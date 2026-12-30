/* v2.27.3 — Theme-aware in-app picker for every HTML select.
   The Android WebView's native popup is suppressed on pointer-down, but the
   custom dialog is opened only after pointer-up/click dispatch has completed.
   This avoids the opening tap landing on the newly-created backdrop and
   immediately closing the dialog. The original select remains the data source. */
(function installNagehThemeSelectPicker(){
  'use strict';
  if(typeof document==='undefined'||!document.body||document.__nagehSelectPickerInstalled)return;
  document.__nagehSelectPickerInstalled=true;

  let root=null,activeSelect=null,optionButtons=[];
  let pendingPointer=null,openingBackdropGuard=null,pointerSequence=0,lastPointerSelect=null,lastPointerSelectUntil=0;

  function findSelect(target){
    let node=target;
    while(node&&node!==document){
      if(node.tagName&&String(node.tagName).toLowerCase()==='select')return node;
      node=node.parentNode;
    }
    return null;
  }

  function optionLabel(option){
    const value=String(option.label||option.textContent||'').trim();
    return value||'—';
  }

  function selectTitle(select){
    const labelled=select.getAttribute('aria-label')||select.getAttribute('title');
    if(labelled)return labelled;
    const label=select.closest?select.closest('label'):null;
    const caption=label&&label.querySelector?label.querySelector('span'):null;
    const text=caption&&caption.textContent?caption.textContent.trim():'';
    return text||'اختر من القائمة';
  }

  function ensureRoot(){
    if(root&&root.isConnected)return root;
    root=document.createElement('div');
    root.id='nageh-select-picker';
    root.className='nageh-select-picker';
    root.hidden=true;
    root.innerHTML='<div class="nageh-select-backdrop" data-picker-close="1"></div><section class="nageh-select-dialog" role="dialog" aria-modal="true" aria-labelledby="nageh-select-title"><header class="nageh-select-head"><h2 id="nageh-select-title"></h2><button type="button" class="nageh-select-close" aria-label="إغلاق" data-picker-close="1">×</button></header><div class="nageh-select-search-wrap"><input class="nageh-select-search" type="search" autocomplete="off" placeholder="ابحث في الخيارات..." aria-label="ابحث في الخيارات"></div><div class="nageh-select-options" role="listbox"></div></section>';
    document.body.appendChild(root);
    root.addEventListener('click',function(event){
      // Ignore the original tap if a WebView retargets it to any part of the
      // newly inserted dialog (backdrop or option), not just the backdrop.
      if(isOpeningGestureClick(event)){
        event.preventDefault();
        if(event.stopPropagation)event.stopPropagation();
        return;
      }
      const close=event.target&&event.target.closest?event.target.closest('[data-picker-close]'):null;
      if(close){event.preventDefault();closePicker(true);return;}
      const button=event.target&&event.target.closest?event.target.closest('.nageh-select-option'):null;
      if(button&&!button.disabled){event.preventDefault();commitOption(Number(button.dataset.optionIndex));}
    });
    root.addEventListener('keydown',function(event){
      if(event.key==='Escape'){event.preventDefault();closePicker(true);}
    });
    const search=root.querySelector('.nageh-select-search');
    search.addEventListener('input',filterOptions);
    return root;
  }

  function isOpeningGestureClick(event){
    const guard=openingBackdropGuard;
    if(!guard)return false;
    const now=Date.now();
    if(now>guard.until){openingBackdropGuard=null;return false;}
    const x=Number(event.clientX||0),y=Number(event.clientY||0);
    const samePoint=Math.abs(x-guard.x)<=6&&Math.abs(y-guard.y)<=6;
    if(samePoint){openingBackdropGuard=null;return true;}
    return false;
  }

  function filterOptions(){
    if(!root)return;
    const query=String(root.querySelector('.nageh-select-search').value||'').trim().toLocaleLowerCase();
    optionButtons.forEach(button=>{
      const text=String(button.dataset.searchText||'').toLocaleLowerCase();
      button.hidden=!!query&&!text.includes(query);
    });
    const empty=root.querySelector('.nageh-select-empty');
    const visible=optionButtons.some(button=>!button.hidden);
    if(empty)empty.hidden=visible;
  }

  function openPicker(select){
    if(!select||!select.isConnected||select.disabled||select.multiple||!select.options||!select.options.length)return false;
    const ui=ensureRoot();
    activeSelect=select;
    const title=ui.querySelector('#nageh-select-title');
    title.textContent=selectTitle(select);
    const searchWrap=ui.querySelector('.nageh-select-search-wrap');
    const search=ui.querySelector('.nageh-select-search');
    const list=ui.querySelector('.nageh-select-options');
    list.textContent='';
    optionButtons=[];
    const options=Array.from(select.options);
    searchWrap.hidden=options.length<9;
    search.value='';
    let currentGroup='';
    options.forEach((option,index)=>{
      const parent=option.parentElement;
      const group=parent&&String(parent.tagName||'').toLowerCase()==='optgroup'?(parent.label||''):'';
      if(group&&group!==currentGroup){
        const heading=document.createElement('div');
        heading.className='nageh-select-group';
        heading.textContent=group;
        list.appendChild(heading);
      }
      currentGroup=group;
      if(option.hidden)return;
      const button=document.createElement('button');
      button.type='button';
      button.className='nageh-select-option'+(index===select.selectedIndex?' is-selected':'');
      button.setAttribute('role','option');
      button.setAttribute('aria-selected',index===select.selectedIndex?'true':'false');
      button.dataset.optionIndex=String(index);
      button.dataset.searchText=optionLabel(option);
      button.disabled=!!(option.disabled||(parent&&parent.disabled));
      const label=document.createElement('span');
      label.className='nageh-select-option-label';
      label.textContent=optionLabel(option);
      const mark=document.createElement('span');
      mark.className='nageh-select-option-mark';
      mark.setAttribute('aria-hidden','true');
      mark.textContent=index===select.selectedIndex?'✓':'';
      button.append(label,mark);
      list.appendChild(button);
      optionButtons.push(button);
    });
    const empty=document.createElement('div');
    empty.className='nageh-select-empty';
    empty.textContent='لا توجد خيارات مطابقة';
    empty.hidden=true;
    list.appendChild(empty);
    ui.hidden=false;
    ui.setAttribute('data-theme',document.documentElement.getAttribute('data-theme')||'emerald');
    ui.classList.toggle('dark',document.documentElement.classList.contains('dark'));
    const selected=optionButtons.find(button=>Number(button.dataset.optionIndex)===select.selectedIndex);
    if(selected&&typeof requestAnimationFrame==='function')requestAnimationFrame(()=>{
      if(!root||root.hidden||!selected.isConnected)return;
      try{selected.scrollIntoView({block:'nearest'});}catch(_){}
    });
    return true;
  }

  function closePicker(restoreFocus=false){
    if(!root||root.hidden)return false;
    const previous=activeSelect;
    activeSelect=null;
    root.hidden=true;
    optionButtons=[];
    if(restoreFocus&&previous&&previous.isConnected){
      try{previous.focus({preventScroll:true});}catch(_){try{previous.focus();}catch(__){}}
    }
    return true;
  }

  function commitOption(index){
    const select=activeSelect;
    if(!select||!select.isConnected)return closePicker(false);
    const option=select.options[index];
    if(!option||option.disabled||(option.parentElement&&option.parentElement.disabled))return;
    const changed=select.selectedIndex!==index;
    select.selectedIndex=index;
    closePicker(false);
    if(changed){
      try{select.dispatchEvent(new Event('input',{bubbles:true}));}catch(_){}
      try{select.dispatchEvent(new Event('change',{bubbles:true}));}catch(_){}
    }
    if(select.isConnected){
      try{select.focus({preventScroll:true});}catch(_){try{select.focus();}catch(__){}}
    }
  }

  function validSelect(select){return !!(select&&!select.disabled&&!select.multiple&&select.options&&select.options.length);}

  function onPointerDown(event){
    const select=findSelect(event.target);
    if(!validSelect(select))return;
    if(event.button!==undefined&&event.button!==0)return;
    // Cancel Android's native popup, but don't insert an overlay while this
    // pointer sequence is still in progress.
    if(event.cancelable)event.preventDefault();
    if(event.stopPropagation)event.stopPropagation();
    pendingPointer={select,pointerId:event.pointerId,sequence:++pointerSequence,x:Number(event.clientX||0),y:Number(event.clientY||0)};
  }

  function onPointerUp(event){
    const pending=pendingPointer;
    if(!pending)return;
    if(pending.pointerId!==undefined&&event.pointerId!==undefined&&pending.pointerId!==event.pointerId)return;
    pendingPointer=null;
    lastPointerSelect=pending.select;
    lastPointerSelectUntil=Date.now()+1000;
    openingBackdropGuard={x:Number(event.clientX||pending.x),y:Number(event.clientY||pending.y),until:Date.now()+400,sequence:pending.sequence};
    // A task boundary lets the original pointerup/click finish before the
    // full-screen backdrop is placed above the page.
    setTimeout(()=>{
      if(pending.sequence!==pointerSequence||!pending.select.isConnected)return;
      openPicker(pending.select);
    },0);
  }

  function onPointerCancel(event){
    if(!pendingPointer)return;
    if(pendingPointer.pointerId!==undefined&&event.pointerId!==undefined&&pendingPointer.pointerId!==event.pointerId)return;
    pendingPointer=null;
    lastPointerSelect=null;
    lastPointerSelectUntil=0;
    pointerSequence++;
  }

  function onClick(event){
    const select=findSelect(event.target);
    if(!validSelect(select))return;
    // Pointer-based activation is handled after pointerup. A detail=0 click is
    // an accessibility/legacy keyboard activation and needs its own fallback.
    if(event.cancelable)event.preventDefault();
    if(event.stopPropagation)event.stopPropagation();
    if(event.detail===0&&!pendingPointer){
      if(root&&!root.hidden)return;
      setTimeout(()=>openPicker(select),0);
      return;
    }
    // Fallback for older browsers without Pointer Events. Do not open twice
    // when this click belongs to the pointer sequence already handled above.
    if(event.detail>0&&!pendingPointer){
      if(lastPointerSelect===select&&Date.now()<=lastPointerSelectUntil)return;
      setTimeout(()=>openPicker(select),0);
    }
  }

  document.addEventListener('pointerdown',onPointerDown,true);
  document.addEventListener('pointerup',onPointerUp,true);
  document.addEventListener('pointercancel',onPointerCancel,true);
  document.addEventListener('click',onClick,true);
  document.addEventListener('keydown',function(event){
    if(root&&!root.hidden&&event.key==='Escape'){event.preventDefault();closePicker(true);return;}
    const select=findSelect(event.target);
    if(!validSelect(select))return;
    if(['Enter',' ','ArrowDown'].includes(event.key)){
      event.preventDefault();
      event.stopPropagation();
      openPicker(select);
    }
  },true);

  if(typeof window!=='undefined'&&typeof window.nagehHandleHardwareBack==='function'){
    const previousBack=window.nagehHandleHardwareBack;
    window.nagehHandleHardwareBack=function(){if(closePicker(true))return;return previousBack.apply(this,arguments);};
  }
  if(typeof window!=='undefined')window.nagehCloseSelectPicker=()=>closePicker(true);
})();

var L=globalThis,N=L.ShadowRoot&&(L.ShadyCSS===void 0||L.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,W=Symbol(),ht=new WeakMap,E=class{constructor(t,e,i){if(this._$cssResult$=!0,i!==W)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=e}get styleSheet(){let t=this.o,e=this.t;if(N&&t===void 0){let i=e!==void 0&&e.length===1;i&&(t=ht.get(e)),t===void 0&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),i&&ht.set(e,t))}return t}toString(){return this.cssText}},dt=r=>new E(typeof r=="string"?r:r+"",void 0,W),M=(r,...t)=>{let e=r.length===1?r[0]:t.reduce((i,s,a)=>i+(n=>{if(n._$cssResult$===!0)return n.cssText;if(typeof n=="number")return n;throw Error("Value passed to 'css' function must be a 'css' function result: "+n+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(s)+r[a+1],r[0]);return new E(e,r,W)},pt=(r,t)=>{if(N)r.adoptedStyleSheets=t.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of t){let i=document.createElement("style"),s=L.litNonce;s!==void 0&&i.setAttribute("nonce",s),i.textContent=e.cssText,r.appendChild(i)}},V=N?r=>r:r=>r instanceof CSSStyleSheet?(t=>{let e="";for(let i of t.cssRules)e+=i.cssText;return dt(e)})(r):r;var{is:Tt,defineProperty:Pt,getOwnPropertyDescriptor:Ut,getOwnPropertyNames:Ot,getOwnPropertySymbols:Ht,getPrototypeOf:Dt}=Object,j=globalThis,ct=j.trustedTypes,Rt=ct?ct.emptyScript:"",qt=j.reactiveElementPolyfillSupport,T=(r,t)=>r,F={toAttribute(r,t){switch(t){case Boolean:r=r?Rt:null;break;case Object:case Array:r=r==null?r:JSON.stringify(r)}return r},fromAttribute(r,t){let e=r;switch(t){case Boolean:e=r!==null;break;case Number:e=r===null?null:Number(r);break;case Object:case Array:try{e=JSON.parse(r)}catch{e=null}}return e}},mt=(r,t)=>!Tt(r,t),ut={attribute:!0,type:String,converter:F,reflect:!1,useDefault:!1,hasChanged:mt};Symbol.metadata??=Symbol("metadata"),j.litPropertyMetadata??=new WeakMap;var v=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,e=ut){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(t,e),!e.noAccessor){let i=Symbol(),s=this.getPropertyDescriptor(t,i,e);s!==void 0&&Pt(this.prototype,t,s)}}static getPropertyDescriptor(t,e,i){let{get:s,set:a}=Ut(this.prototype,t)??{get(){return this[e]},set(n){this[e]=n}};return{get:s,set(n){let d=s?.call(this);a?.call(this,n),this.requestUpdate(t,d,i)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??ut}static _$Ei(){if(this.hasOwnProperty(T("elementProperties")))return;let t=Dt(this);t.finalize(),t.l!==void 0&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(T("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(T("properties"))){let e=this.properties,i=[...Ot(e),...Ht(e)];for(let s of i)this.createProperty(s,e[s])}let t=this[Symbol.metadata];if(t!==null){let e=litPropertyMetadata.get(t);if(e!==void 0)for(let[i,s]of e)this.elementProperties.set(i,s)}this._$Eh=new Map;for(let[e,i]of this.elementProperties){let s=this._$Eu(e,i);s!==void 0&&this._$Eh.set(s,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){let e=[];if(Array.isArray(t)){let i=new Set(t.flat(1/0).reverse());for(let s of i)e.unshift(V(s))}else t!==void 0&&e.push(V(t));return e}static _$Eu(t,e){let i=e.attribute;return i===!1?void 0:typeof i=="string"?i:typeof t=="string"?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),this.renderRoot!==void 0&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){let t=new Map,e=this.constructor.elementProperties;for(let i of e.keys())this.hasOwnProperty(i)&&(t.set(i,this[i]),delete this[i]);t.size>0&&(this._$Ep=t)}createRenderRoot(){let t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return pt(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,e,i){this._$AK(t,i)}_$ET(t,e){let i=this.constructor.elementProperties.get(t),s=this.constructor._$Eu(t,i);if(s!==void 0&&i.reflect===!0){let a=(i.converter?.toAttribute!==void 0?i.converter:F).toAttribute(e,i.type);this._$Em=t,a==null?this.removeAttribute(s):this.setAttribute(s,a),this._$Em=null}}_$AK(t,e){let i=this.constructor,s=i._$Eh.get(t);if(s!==void 0&&this._$Em!==s){let a=i.getPropertyOptions(s),n=typeof a.converter=="function"?{fromAttribute:a.converter}:a.converter?.fromAttribute!==void 0?a.converter:F;this._$Em=s;let d=n.fromAttribute(e,a.type);this[s]=d??this._$Ej?.get(s)??d,this._$Em=null}}requestUpdate(t,e,i,s=!1,a){if(t!==void 0){let n=this.constructor;if(s===!1&&(a=this[t]),i??=n.getPropertyOptions(t),!((i.hasChanged??mt)(a,e)||i.useDefault&&i.reflect&&a===this._$Ej?.get(t)&&!this.hasAttribute(n._$Eu(t,i))))return;this.C(t,e,i)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(t,e,{useDefault:i,reflect:s,wrapped:a},n){i&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,n??e??this[t]),a!==!0||n!==void 0)||(this._$AL.has(t)||(this.hasUpdated||i||(e=void 0),this._$AL.set(t,e)),s===!0&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let t=this.scheduleUpdate();return t!=null&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[s,a]of this._$Ep)this[s]=a;this._$Ep=void 0}let i=this.constructor.elementProperties;if(i.size>0)for(let[s,a]of i){let{wrapped:n}=a,d=this[s];n!==!0||this._$AL.has(s)||d===void 0||this.C(s,void 0,a,d)}}let t=!1,e=this._$AL;try{t=this.shouldUpdate(e),t?(this.willUpdate(e),this._$EO?.forEach(i=>i.hostUpdate?.()),this.update(e)):this._$EM()}catch(i){throw t=!1,this._$EM(),i}t&&this._$AE(e)}willUpdate(t){}_$AE(t){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(t){}firstUpdated(t){}};v.elementStyles=[],v.shadowRootOptions={mode:"open"},v[T("elementProperties")]=new Map,v[T("finalized")]=new Map,qt?.({ReactiveElement:v}),(j.reactiveElementVersions??=[]).push("2.1.2");var tt=globalThis,gt=r=>r,B=tt.trustedTypes,ft=B?B.createPolicy("lit-html",{createHTML:r=>r}):void 0,wt="$lit$",$=`lit$${Math.random().toFixed(9).slice(2)}$`,_t="?"+$,Lt=`<${_t}>`,w=document,U=()=>w.createComment(""),O=r=>r===null||typeof r!="object"&&typeof r!="function",et=Array.isArray,Nt=r=>et(r)||typeof r?.[Symbol.iterator]=="function",K=`[ 	
\f\r]`,P=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,vt=/-->/g,bt=/>/g,y=RegExp(`>|${K}(?:([^\\s"'>=/]+)(${K}*=${K}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),$t=/'/g,yt=/"/g,kt=/^(?:script|style|textarea|title)$/i,it=r=>(t,...e)=>({_$litType$:r,strings:t,values:e}),o=it(1),Jt=it(2),Yt=it(3),_=Symbol.for("lit-noChange"),h=Symbol.for("lit-nothing"),xt=new WeakMap,x=w.createTreeWalker(w,129);function At(r,t){if(!et(r)||!r.hasOwnProperty("raw"))throw Error("invalid template strings array");return ft!==void 0?ft.createHTML(t):t}var jt=(r,t)=>{let e=r.length-1,i=[],s,a=t===2?"<svg>":t===3?"<math>":"",n=P;for(let d=0;d<e;d++){let l=r[d],u,m,p=-1,f=0;for(;f<l.length&&(n.lastIndex=f,m=n.exec(l),m!==null);)f=n.lastIndex,n===P?m[1]==="!--"?n=vt:m[1]!==void 0?n=bt:m[2]!==void 0?(kt.test(m[2])&&(s=RegExp("</"+m[2],"g")),n=y):m[3]!==void 0&&(n=y):n===y?m[0]===">"?(n=s??P,p=-1):m[1]===void 0?p=-2:(p=n.lastIndex-m[2].length,u=m[1],n=m[3]===void 0?y:m[3]==='"'?yt:$t):n===yt||n===$t?n=y:n===vt||n===bt?n=P:(n=y,s=void 0);let b=n===y&&r[d+1].startsWith("/>")?" ":"";a+=n===P?l+Lt:p>=0?(i.push(u),l.slice(0,p)+wt+l.slice(p)+$+b):l+$+(p===-2?d:b)}return[At(r,a+(r[e]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),i]},H=class r{constructor({strings:t,_$litType$:e},i){let s;this.parts=[];let a=0,n=0,d=t.length-1,l=this.parts,[u,m]=jt(t,e);if(this.el=r.createElement(u,i),x.currentNode=this.el.content,e===2||e===3){let p=this.el.content.firstChild;p.replaceWith(...p.childNodes)}for(;(s=x.nextNode())!==null&&l.length<d;){if(s.nodeType===1){if(s.hasAttributes())for(let p of s.getAttributeNames())if(p.endsWith(wt)){let f=m[n++],b=s.getAttribute(p).split($),q=/([.?@])?(.*)/.exec(f);l.push({type:1,index:a,name:q[2],strings:b,ctor:q[1]==="."?X:q[1]==="?"?J:q[1]==="@"?Y:S}),s.removeAttribute(p)}else p.startsWith($)&&(l.push({type:6,index:a}),s.removeAttribute(p));if(kt.test(s.tagName)){let p=s.textContent.split($),f=p.length-1;if(f>0){s.textContent=B?B.emptyScript:"";for(let b=0;b<f;b++)s.append(p[b],U()),x.nextNode(),l.push({type:2,index:++a});s.append(p[f],U())}}}else if(s.nodeType===8)if(s.data===_t)l.push({type:2,index:a});else{let p=-1;for(;(p=s.data.indexOf($,p+1))!==-1;)l.push({type:7,index:a}),p+=$.length-1}a++}}static createElement(t,e){let i=w.createElement("template");return i.innerHTML=t,i}};function A(r,t,e=r,i){if(t===_)return t;let s=i!==void 0?e._$Co?.[i]:e._$Cl,a=O(t)?void 0:t._$litDirective$;return s?.constructor!==a&&(s?._$AO?.(!1),a===void 0?s=void 0:(s=new a(r),s._$AT(r,e,i)),i!==void 0?(e._$Co??=[])[i]=s:e._$Cl=s),s!==void 0&&(t=A(r,s._$AS(r,t.values),s,i)),t}var G=class{constructor(t,e){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){let{el:{content:e},parts:i}=this._$AD,s=(t?.creationScope??w).importNode(e,!0);x.currentNode=s;let a=x.nextNode(),n=0,d=0,l=i[0];for(;l!==void 0;){if(n===l.index){let u;l.type===2?u=new D(a,a.nextSibling,this,t):l.type===1?u=new l.ctor(a,l.name,l.strings,this,t):l.type===6&&(u=new Q(a,this,t)),this._$AV.push(u),l=i[++d]}n!==l?.index&&(a=x.nextNode(),n++)}return x.currentNode=w,s}p(t){let e=0;for(let i of this._$AV)i!==void 0&&(i.strings!==void 0?(i._$AI(t,i,e),e+=i.strings.length-2):i._$AI(t[e])),e++}},D=class r{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,e,i,s){this.type=2,this._$AH=h,this._$AN=void 0,this._$AA=t,this._$AB=e,this._$AM=i,this.options=s,this._$Cv=s?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode,e=this._$AM;return e!==void 0&&t?.nodeType===11&&(t=e.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,e=this){t=A(this,t,e),O(t)?t===h||t==null||t===""?(this._$AH!==h&&this._$AR(),this._$AH=h):t!==this._$AH&&t!==_&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):Nt(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==h&&O(this._$AH)?this._$AA.nextSibling.data=t:this.T(w.createTextNode(t)),this._$AH=t}$(t){let{values:e,_$litType$:i}=t,s=typeof i=="number"?this._$AC(t):(i.el===void 0&&(i.el=H.createElement(At(i.h,i.h[0]),this.options)),i);if(this._$AH?._$AD===s)this._$AH.p(e);else{let a=new G(s,this),n=a.u(this.options);a.p(e),this.T(n),this._$AH=a}}_$AC(t){let e=xt.get(t.strings);return e===void 0&&xt.set(t.strings,e=new H(t)),e}k(t){et(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,i,s=0;for(let a of t)s===e.length?e.push(i=new r(this.O(U()),this.O(U()),this,this.options)):i=e[s],i._$AI(a),s++;s<e.length&&(this._$AR(i&&i._$AB.nextSibling,s),e.length=s)}_$AR(t=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);t!==this._$AB;){let i=gt(t).nextSibling;gt(t).remove(),t=i}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}},S=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,e,i,s,a){this.type=1,this._$AH=h,this._$AN=void 0,this.element=t,this.name=e,this._$AM=s,this.options=a,i.length>2||i[0]!==""||i[1]!==""?(this._$AH=Array(i.length-1).fill(new String),this.strings=i):this._$AH=h}_$AI(t,e=this,i,s){let a=this.strings,n=!1;if(a===void 0)t=A(this,t,e,0),n=!O(t)||t!==this._$AH&&t!==_,n&&(this._$AH=t);else{let d=t,l,u;for(t=a[0],l=0;l<a.length-1;l++)u=A(this,d[i+l],e,l),u===_&&(u=this._$AH[l]),n||=!O(u)||u!==this._$AH[l],u===h?t=h:t!==h&&(t+=(u??"")+a[l+1]),this._$AH[l]=u}n&&!s&&this.j(t)}j(t){t===h?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}},X=class extends S{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===h?void 0:t}},J=class extends S{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==h)}},Y=class extends S{constructor(t,e,i,s,a){super(t,e,i,s,a),this.type=5}_$AI(t,e=this){if((t=A(this,t,e,0)??h)===_)return;let i=this._$AH,s=t===h&&i!==h||t.capture!==i.capture||t.once!==i.once||t.passive!==i.passive,a=t!==h&&(i===h||s);s&&this.element.removeEventListener(this.name,this,i),a&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}},Q=class{constructor(t,e,i){this.element=t,this.type=6,this._$AN=void 0,this._$AM=e,this.options=i}get _$AU(){return this._$AM._$AU}_$AI(t){A(this,t)}};var Bt=tt.litHtmlPolyfillSupport;Bt?.(H,D),(tt.litHtmlVersions??=[]).push("3.3.3");var St=(r,t,e)=>{let i=e?.renderBefore??t,s=i._$litPart$;if(s===void 0){let a=e?.renderBefore??null;i._$litPart$=s=new D(t.insertBefore(U(),a),a,void 0,e??{})}return s._$AI(r),s};var st=globalThis,g=class extends v{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=St(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return _}};g._$litElement$=!0,g.finalized=!0,st.litElementHydrateSupport?.({LitElement:g});var It=st.litElementPolyfillSupport;It?.({LitElement:g});(st.litElementVersions??=[]).push("4.2.2");var z=Array.from({length:48},(r,t)=>String(Math.floor(t/2)).padStart(2,"0")+(t%2?":30":":00")),C=r=>"var(--"+(r==="off"?"t0":r)+")";function k(r){let t=Object.keys(r).sort();return t.map((e,i)=>({start:e,preset:r[e],end:t[i+1]||"24:00",size:(t[i+1]?z.indexOf(t[i+1]):48)-z.indexOf(e)}))}function I(r,t=new Date){let e=Object.fromEntries(new Intl.DateTimeFormat("en-GB",{timeZone:r,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(t).map(s=>[s.type,s.value])),i=Date.UTC(+e.year,+e.month-1,+e.day);return{day:(new Date(i).getUTCDay()+6)%7,date:i,time:e.hour+":"+e.minute,percent:(+e.hour*60+ +e.minute)/14.4}}var Zt={off:0,t1:1,t2:2,t3:3};function zt(r,t=!0){return o`<span class="needle"></span
    >${t?o`<span class="moment">${r.time}</span>`:h}`}function Ct(r,t){return o`<span class="graph" style=${"--hour:"+t.percent+"%"}>
    <span class="graphlabels"
      ><span>T3</span><span>T2</span><span>T1</span></span
    >
    <span class="span"
      ><span class="bars">
        ${k(r).flatMap(({size:e,preset:i})=>{let s=`--tone:${C(i)};--level:${Zt[i]}`;return Array.from({length:e},()=>o`<span class="bar" style=${s}></span>`)})}
        ${zt(t,!1)}</span
      >${Wt(t)}</span
    >
  </span>`}function Wt(r){let{percent:t,time:e}=r;return o`<span class="marks">
    ${[0,6,12,18,24].map(i=>{let s=i/24*100,a=i===0||i===24;return Math.abs(s-t)<(a?14.5:12)?h:o`<span style="left:clamp(7px, ${s}%, 100% - 7px)"
        >${String(i).padStart(2,"0")}</span
      >`})}
    <span class="at-now">${e}</span>
  </span>`}function at(r,t,e,i,s=!0){return o`<span
    class="track ${t===e.day?"":"reference"}"
    style=${"--hour:"+e.percent+"%"}
  >
    <span class="strip"
      >${k(r).map(a=>o`<span title=${a.start+" \xB7 "+i(a.preset)} style=${"flex:"+a.size+";background:"+C(a.preset)}></span>`)}</span
    >${t===e.day?zt(e,s):h}
  </span>`}function rt(r,t,e){let{min_temp:i=7,max_temp:s=35}=e,a=e.target_temp_step||.5,n=(r-i)/a,d=Math.floor((s-i)/a+1e-6),l=t===1?Math.floor(n+1e-6)+1:Math.ceil(n-1e-6)-1;return+(i+Math.max(0,Math.min(d,l))*a).toFixed(6)}var Et=M`
  :host {
    --ha-ink: var(--primary-text-color, #202124);
    --ha-paper: var(--ha-card-background, var(--card-background-color, #fff));
    --ha-sub: var(--secondary-text-color, #62676d);
    --ha-line: var(--divider-color, #dee5e9);
    --ha-base: var(--secondary-background-color, #f2f5f7);
    --ha-blue: color-mix(
      in srgb,
      var(--primary-color, #039be5) 65%,
      var(--ha-ink)
    );
    --ha-tint: color-mix(
      in srgb,
      var(--primary-color, #039be5) 12%,
      var(--ha-paper)
    );
    --ha-heat: color-mix(in srgb, #ef7415 72%, var(--ha-ink));
    --t0: #939da5;
    --t1: #528ce0;
    --t2: #18a39d;
    --t3: #f69a35;
    --pad: 20px;
    display: block;
    color: var(--ha-ink);
    font: 400 14px/1.3
      var(--ha-font-family-body, var(--primary-font-family, Roboto, sans-serif));
    font-variant-numeric: tabular-nums;
  }
  * {
    box-sizing: border-box;
  }
  ha-card,
  dialog {
    color: inherit;
    font: inherit;
    container-type: inline-size;
  }
  ha-card {
    display: block;
  }
  button,
  select {
    color: inherit;
    font: inherit;
    font-variant-numeric: tabular-nums;
    border: 0;
    border-radius: 10px;
    padding: 0;
    background: transparent;
    min-height: 44px;
    min-width: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    cursor: pointer;
  }
  button:disabled {
    opacity: 0.45;
    cursor: default;
  }
  :is(button, select):focus-visible {
    outline: 2px solid var(--ha-blue);
    outline-offset: -2px;
  }
  @media (hover: hover) {
    button:enabled:hover:not(
        .chartbtn,
        [aria-pressed="true"],
        [aria-checked="true"]
      ) {
      background: color-mix(in srgb, var(--ha-blue) 10%, var(--ha-paper));
    }
  }
  svg {
    width: 18px;
    height: 18px;
    flex: none;
    display: block;
  }
  :is(
    .row,
    .head,
    .foot,
    .readings,
    .picker,
    .steps,
    .state,
    .line,
    .pref,
    .readline,
    .heading,
    .overlay,
    .tag
  ) {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  :is(.row, .head, .readings, .steps, .pref, .readline) {
    justify-content: space-between;
  }
  .head {
    padding: 10px var(--pad);
  }
  .zone .head {
    padding: var(--pad) var(--pad) 0;
  }
  .picker {
    min-width: 0;
    font-size: 17px;
    font-weight: 550;
    line-height: 22px;
    gap: 7px;
  }
  .picker span {
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
  .picker svg {
    width: 22px;
    height: 22px;
    color: var(--ha-blue);
  }
  .state,
  .heading span {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-weight: 450;
    color: var(--ha-sub);
    white-space: nowrap;
    font-size: 12px;
  }
  .state svg,
  .heading svg {
    width: 14px;
    height: 14px;
  }
  .state.hot {
    color: var(--ha-heat);
  }
  .inside {
    padding: 0 var(--pad) 18px;
  }
  .readings {
    margin: 13px 0 2px;
    align-items: flex-start;
  }
  .ambient {
    display: grid;
    align-self: center;
    grid-template-rows: 23px 52px;
    align-items: center;
  }
  .sub {
    font-size: 13px;
    font-weight: 450;
    color: var(--ha-sub);
  }
  .meter {
    display: grid;
    justify-items: center;
    min-width: 0;
  }
  .steps {
    gap: 0;
    border-radius: 14px;
    padding: 0 2px;
    background: var(--ha-tint);
    height: 52px;
    width: clamp(170px, 46cqw, 211px);
  }
  .steps.locked {
    justify-content: center;
    background: var(--ha-base);
  }
  .meter .steps .round {
    height: 100%;
  }
  .round {
    min-width: 44px;
    color: var(--ha-blue);
  }
  .round svg {
    width: 21px;
    height: 21px;
  }
  .value,
  .temp {
    font-size: 26px;
    line-height: 1;
    font-weight: 500;
    letter-spacing: -0.9px;
    display: inline-flex;
    gap: 3px;
    white-space: nowrap;
  }
  .value small,
  .temp small {
    font-size: 14px;
    font-weight: 450;
    margin-top: 3px;
    letter-spacing: 0;
  }
  .ambient .value {
    font-size: clamp(30px, 10.5cqw, 44px);
    letter-spacing: -1.6px;
  }
  .ambient small {
    font-size: clamp(14px, 4cqw, 17px);
    margin-top: 4px;
  }
  .mode {
    color: var(--ha-blue);
    font-size: 13px;
    font-weight: 550;
    padding: 0 10px;
    gap: 5px;
  }
  .mode.preview {
    color: var(--ha-sub);
  }
  .mode svg:last-child,
  .when svg {
    width: 15px;
    height: 15px;
  }

  /* Keep the same chart under the controls, including when paused. */
  .timeline {
    position: relative;
    display: grid;
    align-items: end;
  }
  .chartbtn {
    display: flex;
    align-items: end;
    /* Leave room for the time marker inside the chart's tap area. */
    padding-top: 14px;
    width: 100%;
    text-align: left;
  }
  .paused .graph {
    filter: blur(2.6px);
    opacity: 0.31;
  }
  .overlay {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    background: var(--ha-paper);
    border: 1px solid var(--ha-line);
    border-radius: 11px;
    gap: 0;
    width: max-content;
    max-width: 100%;
    color: var(--ha-blue);
    font-size: 13px;
    font-weight: 550;
  }
  .overlay button {
    min-width: 44px;
    padding: 0 13px;
  }
  .when {
    border-radius: 10px 0 0 10px;
    text-wrap: balance;
  }
  .when + .resume {
    padding: 0 6px;
    border-radius: 0 10px 10px 0;
    border-left: 1px solid var(--ha-line);
  }
  .timeline:has(:popover-open) .when svg {
    transform: rotate(180deg);
  }
  #duration-menu,
  dialog {
    background: var(--ha-paper);
    color: var(--ha-ink);
    border: 1px solid var(--ha-line);
    max-height: calc(100dvh - 16px);
    overflow-y: auto;
  }
  #duration-menu {
    position: fixed;
    inset: auto;
    margin: 0;
    padding: 4px;
    border-radius: 13px;
    box-shadow: var(--ha-card-box-shadow, 0 3px 12px #0002);
    width: min(244px, 100vw - 16px);
  }
  #duration-menu button {
    display: grid;
    grid-template-columns: 18px minmax(0, 1fr) auto;
    gap: 9px;
    text-align: left;
    padding: 0 11px;
    width: 100%;
    border-radius: 8px;
  }
  #duration-menu small {
    font-size: 13px;
    text-align: right;
    color: var(--ha-sub);
  }
  #duration-menu [aria-checked="false"] svg {
    visibility: hidden;
  }
  #duration-menu [aria-checked="true"],
  .line[aria-current],
  .period[aria-current] {
    background: var(--ha-tint);
    color: var(--ha-blue);
    font-weight: 550;
  }
  #duration-menu [aria-checked="true"] small {
    color: inherit;
  }

  .graph {
    --level-height: 19px;
    display: flex;
    align-items: flex-start;
    gap: 9px;
    width: 100%;
    font-size: 11px;
    color: var(--ha-sub);
  }
  .graphlabels {
    display: grid;
    grid-template-rows: repeat(3, var(--level-height));
    align-items: center;
  }
  .span {
    flex: 1;
    min-width: 0;
  }
  .bars {
    height: calc(3 * var(--level-height));
    display: grid;
    grid-template-columns: repeat(48, minmax(0, 1fr));
    align-items: end;
    gap: 2px;
    position: relative;
    background: repeating-linear-gradient(
      var(--ha-line) 0 1px,
      transparent 1px var(--level-height)
    );
  }
  .bar {
    height: calc(var(--level) * var(--level-height));
    min-height: 4px;
    background: var(--tone);
    border-radius: 3px 3px 0 0;
  }
  .needle {
    background: var(--ha-ink);
    position: absolute;
    width: 2px;
    top: -4px;
    bottom: -4px;
    left: var(--hour);
    transform: translateX(-1px);
    pointer-events: none;
  }
  .bars .needle {
    top: -8px;
    bottom: 0;
  }
  .bars .needle::before {
    content: "";
    position: absolute;
    background: inherit;
    width: 6px;
    height: 6px;
    border-radius: 50%;
    left: -2px;
    top: -3px;
  }
  .marks {
    display: block;
    position: relative;
    height: 22px;
  }
  .marks span,
  .moment {
    position: absolute;
    bottom: 0;
    transform: translateX(-50%);
  }
  .marks .at-now,
  .moment {
    left: clamp(18px, var(--hour), 100% - 18px);
    color: var(--ha-ink);
    font-weight: 600;
  }
  .moment {
    top: -24px;
    bottom: auto;
    font-size: 12px;
  }

  dialog {
    padding: 0;
    max-width: calc(100vw - 16px);
    width: 434px;
    max-height: 90dvh;
    margin: auto;
    border-radius: var(--ha-card-border-radius, 18px);
  }
  dialog::backdrop {
    background: rgb(0 0 0 / 0.38);
  }
  dialog .head,
  dialog .foot {
    position: sticky;
    z-index: 2;
    background: var(--ha-paper);
  }
  dialog .head {
    top: 0;
    padding-right: calc(var(--pad) - 9px);
  }
  .head .close {
    margin-left: auto;
    color: var(--ha-sub);
  }
  .head strong {
    font-size: 18px;
    font-weight: 550;
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .head strong small {
    display: block;
    color: var(--ha-sub);
    font-size: 12px;
    font-weight: 400;
  }
  .head .round:first-child {
    margin-left: -10px;
  }
  .heading {
    margin: 2px 0 10px;
    line-height: 20px;
  }
  .heading strong,
  .period b {
    font-weight: 550;
  }
  .heading span {
    font-size: 13px;
  }
  .modes {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 6px;
  }
  .modepick {
    min-height: 64px;
    flex-direction: column;
    gap: 6px;
    background: var(--ha-base);
    font-weight: 500;
    font-size: 13px;
  }
  .modepick svg {
    width: 20px;
    height: 20px;
  }
  .modepick[aria-pressed="true"] {
    color: var(--ha-blue);
    background: var(--ha-tint);
    font-weight: 600;
    box-shadow: inset 0 0 0 1px
      color-mix(in srgb, var(--ha-blue) 64%, var(--ha-paper));
  }
  .durations {
    display: grid;
    grid-template-columns: repeat(6, minmax(0, 1fr));
    gap: 7px;
  }
  .durations button {
    grid-column: span 2;
    font-size: 13px;
    border: 1px solid var(--ha-line);
    padding: 4px;
  }
  .durations button:nth-child(-n + 2) {
    grid-column: span 3;
  }
  .durations b {
    font-weight: 550;
    white-space: nowrap;
  }
  .period {
    display: grid;
    grid-template-columns: 5px 1.2fr 1fr auto;
    align-items: center;
    column-gap: 11px;
    padding: 0 8px;
    min-height: 44px;
    border-radius: 8px;
    font-size: 13px;
    margin: 0 -5px;
  }
  .dot {
    display: inline-block;
    width: 5px;
    height: 22px;
    background: var(--tone);
    border-radius: 2px;
    flex: none;
  }
  .tag {
    display: inline-flex;
    gap: 6px;
    white-space: nowrap;
  }
  .foot {
    bottom: 0;
    padding: 0 var(--pad) 16px;
  }
  .foot button,
  .action {
    color: var(--ha-blue);
    font-size: 13px;
    border: 1px solid var(--ha-line);
    font-weight: 550;
    padding: 4px;
  }
  .foot button {
    flex: 1;
  }
  .foot .solid {
    background: var(--ha-tint);
    border-color: transparent;
  }
  .pref {
    padding: 12px 0;
  }
  .pref + .pref {
    border-top: 1px solid var(--ha-line);
  }
  .pref .steps {
    width: 168px;
    height: 46px;
    border-radius: 10px;
    padding: 0;
  }
  .temp {
    font-size: 18px;
    letter-spacing: 0;
  }
  .temp small {
    font-size: 12px;
  }
  .preview-info {
    margin: 4px 0 8px;
  }
  .readline {
    min-height: 44px;
  }
  .modenote {
    margin: 10px 0 0;
    font-size: 13px;
    color: var(--ha-sub);
  }
  .error {
    color: var(--error-color, #b00020);
    padding: 10px var(--pad);
    overflow-wrap: anywhere;
  }

  .track {
    display: flex;
    flex: 1;
    min-width: 0;
    position: relative;
  }
  .strip {
    display: flex;
    flex: 1;
    overflow: hidden;
    height: 15px;
    border-radius: 5px;
  }
  .track .needle {
    box-shadow: 0 0 0 1px var(--ha-paper);
  }
  .weektime {
    display: flex;
    justify-content: space-between;
    color: var(--ha-sub);
    font-size: 11px;
    margin: 0 30px 2px 91px;
  }
  .line {
    width: 100%;
    min-height: 44px;
    justify-content: flex-start;
    text-align: left;
    padding: 0 5px;
    font-size: 13px;
  }
  .line > svg:last-child {
    width: 16px;
    color: var(--ha-sub);
  }
  .day {
    width: 78px;
  }
  .key {
    display: flex;
    gap: 8px 14px;
    flex-wrap: wrap;
    justify-content: center;
    margin-top: 12px;
    font-size: 12px;
  }
  .key .dot {
    width: 10px;
    height: 10px;
  }
  .rail {
    padding-top: 27px;
  }
  .slots {
    margin: 12px 0;
  }
  .slots .line {
    display: grid;
    grid-template-columns: 1fr 1.45fr 44px;
    gap: 6px;
    padding: 3px 0;
  }
  .field {
    display: block;
    width: 100%;
    border-radius: 8px;
    background: var(--ha-base);
    padding-inline: 6px;
    font-size: 14px;
  }
  option {
    background: var(--ha-paper);
    color: var(--ha-ink);
  }
  .line.action {
    justify-content: center;
    margin-top: 8px;
  }
  .checks label {
    cursor: pointer;
    border-radius: 8px;
  }
  .checks label:has(:checked) {
    background: var(--ha-tint);
    color: var(--ha-blue);
  }
  input {
    accent-color: var(--ha-blue);
    width: 19px;
    height: 19px;
  }
  @container (max-width:400px) {
    .head,
    .inside,
    .foot {
      --pad: 14px;
    }
    .modepick,
    .period {
      font-size: 12px;
    }
    .period {
      column-gap: 8px;
    }
    .pref .steps {
      width: 155px;
    }
    .pref {
      font-size: 13px;
    }
    .bars {
      gap: 1px;
    }
    .meter .value {
      font-size: 23px;
    }
  }
  @container (max-width:340px) {
    .head,
    .inside,
    .foot {
      --pad: 11px;
    }
    .head,
    .readings,
    .pref,
    .foot button {
      gap: 4px;
    }
    .ambient .value {
      letter-spacing: -1px;
      font-size: 28px;
    }
    .meter .steps {
      width: 158px;
    }
    .value small {
      font-size: 12px;
    }
    .picker {
      font-size: 16px;
    }
    .modes {
      grid-template-columns: 1.22fr 1fr 1fr 0.78fr;
      gap: 4px;
    }
    .modepick {
      letter-spacing: -0.2px;
      font-size: 11px;
    }
    .foot button,
    .durations button,
    .pref {
      font-size: 12px;
    }
    .period {
      column-gap: 5px;
    }
    .pref .steps {
      width: 146px;
    }
    .temp {
      font-size: 16px;
    }
    .field {
      padding-inline: 2px;
      font-size: 13px;
    }
  }
  @container (max-width:295px) {
    .ambient .value {
      font-size: 24px;
    }
    .meter .value {
      font-size: 20px;
    }
    .meter .steps {
      width: 146px;
    }
    .pref {
      flex-wrap: wrap;
    }
  }
  @container (max-width:255px) {
    .readings {
      flex-direction: column;
      align-items: center;
    }
    .ambient {
      display: flex;
      gap: 8px;
    }
    .head {
      flex-wrap: wrap;
    }
  }
`;function nt(r){return Object.entries(r.states).filter(([t,e])=>t.startsWith("sensor.")&&e.attributes.crono_source)}var Z=class extends g{static styles=M`
    label {
      display: block;
      color: var(--secondary-text-color);
      font-size: 14px;
    }
    select {
      display: block;
      background: var(--secondary-background-color);
      color: var(--primary-text-color);
      border: 0;
      border-bottom: 1px solid currentColor;
      width: 100%;
      margin: 6px 0;
      padding: 12px;
      font: inherit;
      font-size: 16px;
    }
  `;static properties={hass:{attribute:!1},config:{state:!0}};setConfig(t){this.config=t}render(){if(!(!this.hass||!this.config))return o`<label
      >${this.hass.language.startsWith("it")?"Zona":"Zone"}
      <select
        @change=${t=>{let e={...this.config,entity:t.target.value};this.config=e,this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:e},bubbles:!0,composed:!0}))}}
      >
        ${nt(this.hass).map(([t,e])=>o`<option value=${t} ?selected=${this.config.entity===t}>${e.attributes.zone}</option>`)}
      </select></label
    >`}};var Vt={power:"M12 2v10M6.5 5.5a9 9 0 1 0 11 0",resume:"M4 10a8 8 0 1 1 1.8 7M4 4v6h6M12 8v5l3 2",idle:"M9 5v14m6-14v14",close:"m6 6 12 12M6 18 18 6",house:"m3 11 9-8 9 8M5 10v11h14V10M10 21v-7h4v7",away:"M4 7h16q1 0 1 1v11H3V8q0-1 1-1ZM9 7V4h6v3m-8 0v12m10-12v12",hand:"M9 12V5a1.5 1.5 0 0 1 3 0v6-8a1.5 1.5 0 0 1 3 0v8-6a1.5 1.5 0 0 1 3 0v7-3a1.5 1.5 0 0 1 3 0v6c0 3-2 6-5 6h-4c-2 0-3-1-4-2l-5-7q1-3 4 0l2 2Z",thermo:"M14 13.5V5a3 3 0 0 0-6 0v8.5a5 5 0 1 0 6 0ZM11 9v8m0 0v.5M18 5h2m-2 4h1",down:"m6 9 6 6 6-6",right:"m9 6 6 6-6 6",back:"M20 12H4m7 7-7-7 7-7",flame:"M12 22c5 0 8-3.5 8-8 0-3.5-2-6-4-7 0 2-1 3-2 3 1-4-2-7-4-8 .5 5-6 7-6 12 0 4.5 3 8 8 8ZM12 21c-4-1-3-5-1-7 0 2 3 2 3 5a2 2 0 0 1-2 2Z",cal:"M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM7 3v4m10-4v4M3 10h18M7 14h2m3 0h1m3 0h1M7 17h2m3 0h1",tune:"M3 6h3m4 0h11M3 12h10m4 0h4M3 18h5m4 0h9M6 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0m7 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0m-5 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0",clock:"M12 3a9 9 0 1 1 0 18 9 9 0 1 1 0-18M12 7v5l3 2",check:"m4 12 5 5L20 6",copy:"M8 8h12v13H8zM4 16V4h11",add:"M12 5v14M5 12h14",minus:"M5 12h14",edit:"M4 20l1-5L16 4a2.8 2.8 0 0 1 4 4L9 19l-5 1ZM14 6l4 4"},c=r=>o`<svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.85"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path d="${Vt[r]}" />
  </svg>`;var Mt=["t1","t2","t3","off"],ot={program:"cal",manual:"hand",away:"away",off:"power"},R="crono-thermostat-card",lt=class extends g{static styles=Et;static properties={page:{state:!0},busy:{state:!0},error:{state:!0},quickTarget:{state:!0}};static getConfigElement(){return document.createElement(R+"-editor")}static getStubConfig(t){return{entity:nt(t)[0]?.[0]??""}}getCardSize(){return 5}getGridOptions(){return{columns:12,rows:"auto",min_columns:6}}ha;entity="";timer;today=I("UTC");draft={};levels;day=0;selected=new Set;menuEvents;onZoneUpdate;setConfig(t){this.entity!==t.entity&&(this.quickTarget=void 0,this.close()),this.entity=t.entity,this.requestUpdate()}set hass(t){let e=this.ha,i=e?.states[this.entity],s=t.states[this.entity]?.attributes,a=s?.crono_source;this.ha=t,(!s?.control||s.mode!=="program"&&s.mode!=="manual"||i?.attributes.mode==="manual"&&s.mode!=="manual")&&(this.quickTarget=void 0),(!s?.control||s.mode!=="manual"||!this.online)&&this.menu?.hidePopover(),!s?.control&&(this.page==="modes"||this.page==="manual")&&this.close(),i!==t.states[this.entity]&&this.onZoneUpdate?.(),(!e||i!==t.states[this.entity]||a&&e.states[a]!==t.states[a]||e.user?.is_admin!==t.user?.is_admin||e.language!==t.language||e.config.time_zone!==t.config.time_zone)&&this.requestUpdate()}connectedCallback(){super.connectedCallback(),this.tick()}disconnectedCallback(){clearTimeout(this.timer),this.menuEvents?.abort(),super.disconnectedCallback()}tick(){this.requestUpdate(),this.timer=window.setTimeout(()=>this.tick(),60030-Date.now()%6e4)}get zone(){return this.ha.states[this.entity].attributes}get climate(){return this.ha.states[this.zone.crono_source]}get source(){return this.climate?.attributes??{}}get target(){let{control:t,mode:e,levels:i,target:s,command_error:a}=this.zone;if(t&&e==="off")return null;if(t&&e==="away")return i.away;if(this.climate?.state==="off")return null;if(t&&this.online&&!a){if(this.quickTarget!=null)return this.quickTarget;if(e==="manual")return s??this.source.temperature}return this.source.temperature}get online(){return!!this.climate&&!["unavailable","unknown"].includes(this.climate.state)}get tz(){return this.ha.config.time_zone}t(t,e){return this.ha?.language?.startsWith("it")?t:e}get days(){return this.t("Luned\xEC Marted\xEC Mercoled\xEC Gioved\xEC Venerd\xEC Sabato Domenica","Monday Tuesday Wednesday Thursday Friday Saturday Sunday").split(" ")}name(t){return{t1:this.t("Notte","Night"),t2:this.t("Giorno","Day"),t3:"Comfort",off:"Off"}[t]}modeName(t){return{program:this.t("Programma","Schedule"),manual:this.t("Manuale","Manual"),away:this.t("Assente","Away"),off:"Off"}[t]}deg(t){return t.toLocaleString(this.ha?.language,{minimumFractionDigits:1,maximumFractionDigits:2})}value(t){return t==null?"\u2014":o`${this.deg(t)}<small>°C</small>`}temp(t){return t==="off"?"Off":this.deg(this.zone.levels[t])+" \xB0C"}tag(t,e=!0){return o`<span class="tag"
      ><span class="dot" style=${"--tone:"+C(t)}></span
      >${t.toUpperCase()}${e&&t!=="off"?" \xB7 "+this.name(t):""}</span
    >`}render(){if(!this.ha)return h;let t=this.ha.states[this.entity];if(!t?.attributes.crono_source||!t.attributes.week)return o`<ha-card
        ><div class="error">
          ${this.t("Seleziona una zona Crono disponibile.","Select an available Crono zone.")}
        </div></ha-card
      >`;this.today=I(this.tz);let e=this.zone,i=this.target;return o`<ha-card class="zone">
        <div class="head">
          <div class="picker">${c("thermo")}<span>${e.zone}</span></div>
          ${this.status()}
        </div>
        <div class="inside">
          <div class="readings">
            <div class="ambient">
              <div class="sub">${this.t("Ambiente","Room")}</div>
              <span class="value"
                >${this.value(this.source.current_temperature)}</span
              >
            </div>
            <div class="meter">
              ${e.control&&this.online&&i!=null&&e.mode!=="away"?this.stepper(i,s=>this.adjustTarget(s),!0):o`<div class="steps locked">
                      <span class="value">${this.value(i)}</span>
                    </div>`}
              ${this.modeControl()}
            </div>
          </div>
          ${this.timeline(e.week[this.today.day])}
        </div>
        ${this.error&&!this.page?o`<div role="alert" class="error">${this.error}</div>`:h}
      </ha-card>
      <dialog
        aria-labelledby="dialog-title"
        @cancel=${s=>{s.preventDefault(),this.close()}}
        @click=${this.backdrop}
      >
        ${this.page?this.dialog(this.page):h}
      </dialog>`}status(){if(!this.online)return o`<span class="state"
        >${this.t("Non disponibile","Unavailable")}</span
      >`;if(this.zone.command_error)return o`<span class="state hot"
        >${this.t("Comando fallito","Command failed")}</span
      >`;let t=this.source.hvac_action==="heating",e=this.climate.state==="off";return o`<span class="state ${t&&!e?"hot":""}"
      >${c(e?"power":t?"flame":this.source.hvac_action==="idle"?"idle":"thermo")}
      ${e?this.t("Spento","Off"):t?this.t("In funzione","Heating"):this.source.hvac_action==="idle"?this.t("In attesa","Idle"):this.t("Acceso","On")}</span
    >`}modeControl(){let{control:t,mode:e}=this.zone,i=t?e:"program";return o`<button
      class="mode ${t?"":"preview"}"
      aria-haspopup="dialog"
      ?disabled=${this.busy||this.quickTarget!=null}
      @click=${()=>this.open(t?"modes":"preview")}
    >
      ${c(ot[i])}
      ${t?this.modeName(e):this.t("Anteprima","Preview")}
      ${c("down")}
    </button>`}endTime(t,e=""){let i=I(this.tz,new Date(t));return i.date===this.today.date?e+i.time:(i.date===this.today.date+864e5?this.t("Domani","Tomorrow"):this.days[i.day])+" "+i.time}durationLabel(){let t=this.zone.until;return t?this.endTime(t,this.t("Fino alle ","Until ")):this.t("Senza scadenza","Until resumed")}get schedulePage(){return this.zone.control&&this.zone.mode==="program"?"modes":"overview"}timeline(t){let{control:e,mode:i}=this.zone,s=e&&i!=="program",a=i==="manual",n=this.t("Riprendi","Resume");return o`<div class="timeline">
      <button
        class="chartbtn ${s?"paused":""}"
        aria-label=${this.t("Fasce di oggi e impostazioni","Today's schedule and settings")}
        aria-haspopup="dialog"
        @click=${()=>this.open(this.schedulePage)}
      >
        ${Ct(t,this.today)}
      </button>
      ${s?o`<div class="overlay">
              ${a?o`<button
                      class="when"
                      popovertarget="duration-menu"
                      aria-haspopup="menu"
                      aria-controls="duration-menu"
                      ?disabled=${this.busy||!this.online||this.quickTarget!=null}
                      title=${this.t("Modifica durata","Change duration")}
                    >
                      <span aria-live="polite">${this.durationLabel()}</span
                      >${c("down")}
                    </button>`:h}
              <button
                class="resume"
                aria-label=${n}
                title=${n}
                ?disabled=${this.busy||this.quickTarget!=null}
                @click=${()=>this.send("set_mode",{mode:"program"})}
              >
                ${c("resume")}${a?h:n}
              </button>
            </div>`:h}
      ${s&&a?this.durationMenu():h}
    </div>`}get menu(){return this.shadowRoot?.querySelector("#duration-menu")}get durations(){let t=Date.now(),e=this.zone.next_change;return[{key:"next",name:this.t("Prossima fascia","Next period"),end:e},...[1,2,4].map(i=>({key:String(i),name:i===1?this.t("1 ora","1 hour"):i+this.t(" ore"," hours"),end:t+i*36e5})),{key:"hold",name:this.t("Senza scadenza","Until resumed"),end:null}]}durationMenu(){return o`<div
      id="duration-menu"
      popover="auto"
      role="menu"
      aria-label=${this.t("Durata manuale","Manual duration")}
      @beforetoggle=${()=>this.requestUpdate()}
      @toggle=${this.toggleMenu}
      @keydown=${this.navigateMenu}
    >
      ${this.durations.map(({key:t,name:e,end:i})=>{let s=this.zone.duration===t&&(!i||this.zone.until&&this.endTime(this.zone.until)===this.endTime(i));return o`<button
          role="menuitemradio"
          aria-checked=${!!s}
          ?disabled=${this.busy||t==="next"&&!i}
          @click=${()=>this.chooseDuration(t)}
        >
          ${c("check")}<span>${e}</span
          ><small>${i?this.endTime(i):""}</small>
        </button>`})}
    </div>`}toggleMenu(t){this.menuEvents?.abort();let e=t.currentTarget;if(!e.matches(":popover-open"))return;let i=this.shadowRoot?.querySelector(".overlay")?.getBoundingClientRect();if(!i)return e.hidePopover();let{width:s,height:a}=e.getBoundingClientRect(),n=i.left+(i.width-s)/2,d=i.top-a-6;e.style.left=Math.max(8,Math.min(n,innerWidth-s-8))+"px",e.style.top=Math.max(8,d>=8?d:Math.min(i.bottom+6,innerHeight-a-8))+"px",(e.querySelector('button[aria-checked="true"]:enabled')??e.querySelector("button:enabled"))?.focus({preventScroll:!0}),this.menuEvents=new AbortController;let u=()=>e.hidePopover(),{signal:m}=this.menuEvents;window.addEventListener("resize",u,{signal:m}),window.addEventListener("scroll",p=>{p.composedPath().includes(e)||u()},{capture:!0,signal:m})}navigateMenu(t){let e=t.currentTarget,i=Array.from(e.querySelectorAll("button:enabled")),s=i.indexOf(t.target),a={ArrowDown:s+1,ArrowUp:s-1,Home:0,End:i.length-1};if(t.key==="Tab")return e.hidePopover();Object.hasOwn(a,t.key)&&(t.preventDefault(),i[(a[t.key]+i.length)%i.length]?.focus())}chooseDuration(t){if(this.busy||!this.online||!this.zone.control)return;let{mode:e,preset:i,levels:s}=this.zone;if(this.page!=="manual"&&e!=="manual"||t==="next"&&!this.zone.next_change)return;let a=s[i==="off"?"t2":i],n=a;if(e==="manual"&&(n=this.zone.target??a),e==="program"&&(n=this.target??a),n!=null)return this.menu?.hidePopover(),this.send("set_mode",{mode:"manual",temperature:n,duration:t})}stepper(t,e,i=!1){let s=t??this.zone.levels.t2,a=rt(s,-1,this.source),n=rt(s,1,this.source);return o`<div class="steps">
      <button
        class="round"
        aria-label=${this.t("Abbassa","Decrease")}
        ?disabled=${a>=s}
        @click=${()=>e(a)}
      >
        ${c("minus")}
      </button>
      <span class=${i?"value":"temp"}>${this.value(t)}</span>
      <button
        class="round"
        aria-label=${this.t("Alza","Increase")}
        ?disabled=${n<=s}
        @click=${()=>e(n)}
      >
        ${c("add")}
      </button>
    </div>`}get modal(){return this.shadowRoot?.querySelector("dialog")}backdrop(t){let e=this.modal;if(t.target!==e)return;let i=e.getBoundingClientRect();(t.clientX<i.left||t.clientX>i.right||t.clientY<i.top||t.clientY>i.bottom)&&this.close()}open(t){t==="levels"&&(this.levels={...this.zone.levels}),this.go(t)}async adjustTarget(t){if(this.quickTarget!=null){this.quickTarget=t;return}if(this.busy)return;this.quickTarget=t;let{mode:e,crono_source:i}=this.zone,s=e==="manual"?"adjust":"auto";for(;this.quickTarget!=null;){let a=this.quickTarget;if(await this.send("set_mode",{mode:"manual",temperature:a,duration:s}),this.error||!this.isConnected||this.quickTarget==null||((this.zone.mode!=="manual"||this.zone.target!==a)&&await this.waitForZoneUpdate(),this.quickTarget===a||!this.isConnected))break;let n=this.ha?.states[this.entity]?.attributes;if(n?.mode!=="manual"||n.crono_source!==i||n.target!==a)break;s="adjust"}this.quickTarget=void 0}async waitForZoneUpdate(){await new Promise(t=>{let e=window.setTimeout(t,1e3);this.onZoneUpdate=()=>{clearTimeout(e),t()}}),this.onZoneUpdate=void 0}async go(t){this.error="",this.page=t,await this.updateComplete,!(!this.modal||!this.page)&&(this.modal.open||this.modal.showModal(),this.modal.scrollTop=0,this.modal.querySelector("strong")?.focus({preventScroll:!0}))}close(){this.modal?.close(),this.page=null,this.error=""}async send(t,e){if(this.busy)return;let i=this.page;this.error="",this.busy=!0;try{await this.ha.callService("crono_thermostat",t,{climate:this.zone.crono_source,...e}),i&&this.page===i&&this.close()}catch(s){this.error=this.t("Operazione non riuscita. ","Operation failed. ")+(s.message||"")}finally{this.busy=!1}}dialog(t){let e={overview:this.zone.zone,week:this.modeName("program"),day:this.days[this.day],copy:this.t("Copia in","Copy to"),levels:this.t("Temperature","Temperatures"),modes:this.zone.zone,manual:this.zone.zone,preview:this.t("Anteprima","Preview")},s={levels:this.schedulePage,week:this.schedulePage,day:"week",copy:"day"}[t];return o`<div class="head">
        ${s?o`<button class="round" aria-label=${this.t("Indietro","Back")} @click=${()=>this.go(s)}>${c("back")}</button>`:h}
        <strong tabindex="-1" id="dialog-title"
          >${e[t]}${e[t]===this.zone.zone?h:o`<small>${this.zone.zone}</small>`}</strong
        >
        <button
          class="round close"
          aria-label=${this.t("Chiudi","Close")}
          @click=${this.close}
        >
          ${c("close")}
        </button>
      </div>
      ${this.error?o`<div role="alert" class="error">${this.error}</div>`:h}
      ${this.body(t)}`}save(t,e=this.t("Salva","Save"),i=!1){return o`<div class="foot">
      <button @click=${this.close}>${this.t("Annulla","Cancel")}</button>
      <button class="solid" ?disabled=${i||this.busy} @click=${t}>
        ${e}
      </button>
    </div>`}body(t){switch(t){case"overview":return this.renderOverview();case"preview":return this.renderPreview();case"modes":case"manual":return o`${this.renderModes()}${t==="manual"?this.renderManual():this.zone.mode==="program"?this.renderOverview():h}`;case"levels":return this.renderLevels();case"week":return this.renderWeek();case"day":return this.renderDay();case"copy":return this.renderCopy()}}renderOverview(){let t=this.today.day;return o`<div class="inside today-list">
        <div class="row heading">
          <strong>${this.t("Fasce di oggi","Today's schedule")}</strong>
          <span>${c("clock")}${this.today.time}</span>
        </div>
        ${k(this.zone.week[t]).map(e=>o`<div
              class="period"
              aria-current=${e.start<=this.today.time&&this.today.time<e.end?"time":h}
            >
              <span class="dot" style=${"--tone:"+C(e.preset)}></span>
              <span>${e.start} – ${e.end}</span
              ><span>${this.name(e.preset)}</span
              ><b>${e.preset==="off"?"\u2014":this.temp(e.preset)}</b>
            </div>`)}
      </div>
      <div class="foot config">
        <button
          aria-label=${this.t("Modifica programma","Edit schedule")}
          @click=${()=>this.open("week")}
        >
          ${c("edit")}${this.modeName("program")}
        </button>
        <button @click=${()=>this.open("levels")}>
          ${c("thermo")}${this.t("Temperature","Temperatures")}
        </button>
      </div>`}async openSettings(){if(!this.ha?.user?.is_admin||this.busy)return;let t=this.entity,e="/config/integrations/integration/crono_thermostat";this.busy=!0;try{let i=await this.ha.callWS({type:"config/entity_registry/get",entity_id:t});i.config_entry_id&&(e+="#config_entry="+encodeURIComponent(i.config_entry_id))}catch{}finally{this.busy=!1}!this.isConnected||this.page!=="preview"||this.entity!==t||(this.close(),window.history.pushState(null,"",e),window.dispatchEvent(new CustomEvent("location-changed")))}renderPreview(){let{preset:t,zone:e}=this.zone,i=this.ha?.user?.is_admin,s=this.source.temperature,a=s==null?"\u2014":this.deg(s)+" \xB0C";return o`<div class="inside">
        <p class="preview-info">
          ${this.t("In anteprima puoi modificare orari e temperature senza inviare comandi al termostato.","In preview, you can edit times and temperatures without sending commands to the thermostat.")}
        </p>
        <div class="readline">
          <span>${this.t("Sul termostato","On the thermostat")}</span>
          <span>${this.climate?.state==="off"?"Off":a}</span>
        </div>
        <div class="readline">
          <span>${this.t("Da programma","Scheduled")}</span>
          ${t==="off"?h:this.tag(t,!1)}
          <span>${this.temp(t)}</span>
        </div>
        <p class="modenote">
          ${i?this.t(`Per attivare il programma, tocca l\u2019ingranaggio accanto a \xAB${e}\xBB.`,`To activate the schedule, tap the gear next to \u201C${e}\u201D.`):this.t("Chiedi a un amministratore di attivare il programma per questa zona.","Ask an administrator to activate the schedule for this zone.")}
        </p>
      </div>
      ${i?o`<div class="foot">
              <button ?disabled=${this.busy} @click=${this.openSettings}>
                ${this.t("Vai alle impostazioni","Go to settings")}${c("right")}
              </button>
            </div>`:h}`}renderModes(){let t=this.page==="manual"?"manual":this.zone.mode,e=i=>i===this.zone.mode?this.close():i==="manual"?this.go("manual"):this.send("set_mode",{mode:i});return o`<div
      class="inside modes"
      role="group"
      aria-label=${this.t("Modalit\xE0","Mode")}
    >
      ${Object.keys(ot).map(i=>o`<button
            class="modepick"
            aria-pressed=${t===i}
            ?disabled=${this.busy||i==="manual"&&!this.online}
            @click=${()=>e(i)}
          >
            ${c(ot[i])}${this.modeName(i)}
          </button>`)}
    </div>`}renderManual(){let[t,e,i,s,a]=this.durations;return o`<div class="inside">
      <div class="heading">
        <strong>${this.t("Durata","Duration")}</strong>
      </div>
      <div class="durations">
        ${[t,a,e,i,s].map(({key:n,name:d,end:l})=>o`<button
              ?disabled=${this.busy||!this.online||n==="next"&&!l}
              @click=${()=>this.chooseDuration(n)}
            >
              <span
                >${d}${n==="next"&&l?o` <b>– ${this.endTime(l)}</b>`:h}</span
              >
            </button>`)}
      </div>
    </div>`}renderLevels(){let{t1:t,t2:e,t3:i}=this.levels;return o`<div class="inside">
        ${["t1","t2","t3"].map(s=>o`<div class="pref">
              ${this.tag(s)}
              ${this.stepper(this.levels[s],a=>{this.levels[s]=a,this.requestUpdate()})}
            </div>`)}
      </div>
      ${this.save(()=>this.send("set_program",{levels:{t1:t,t2:e,t3:i}}),this.t("Salva temperature","Save temperatures"))}`}renderWeek(){let t=this.today.day;return o`<div class="inside">
      <div class="weektime">
        ${["00","06","12","18","24"].map(e=>o`<span>${e}</span>`)}
      </div>
      ${this.zone.week.map((e,i)=>o`<button
            class="line"
            aria-label=${this.days[i]}
            aria-current=${i===t?"date":h}
            @click=${()=>{this.day=i,this.draft={...e},this.go("day")}}
          >
            <span class="day ${i===t?"today":""}"
              >${this.days[i]}</span
            >${at(e,i,this.today,s=>this.temp(s),!1)}${c("right")}
          </button>`)}
      <div class="key">${Mt.map(e=>this.tag(e,!1))}</div>
    </div>`}renderDay(){let t=this.draft;return o`<div class="inside">
        <div class="rail">
          ${at(t,this.day,this.today,e=>this.temp(e))}
        </div>
        <div class="slots">
          ${k(t).map(({start:e,preset:i},s)=>o`<div class="line">
                <select
                  class="field"
                  aria-label=${this.t("Inizio","Start")}
                  ?disabled=${s===0}
                  @change=${a=>{delete t[e],t[a.target.value]=i,this.requestUpdate()}}
                >
                  ${z.filter(a=>!(a in t)||a===e).map(a=>o`<option ?selected=${a===e} value=${a}>${a}</option>`)}
                </select>
                <select
                  class="field"
                  aria-label=${this.t("Livello","Preset")}
                  @change=${a=>{t[e]=a.target.value,this.requestUpdate()}}
                >
                  ${Mt.map(a=>o`<option ?selected=${a===i} value=${a}>${a==="off"?"Off":a.toUpperCase()+" \xB7 "+this.temp(a)}</option>`)}
                </select>
                <button
                  class="round"
                  aria-label=${this.t("Rimuovi fascia","Delete period")}
                  ?disabled=${s===0}
                  @click=${()=>{delete t[e],this.requestUpdate()}}
                >
                  ${c("close")}
                </button>
              </div>`)}
        </div>
        <button
          class="line action"
          ?disabled=${Object.keys(t).length===48}
          @click=${()=>this.addBlock(t)}
        >
          ${c("add")}${this.t("Aggiungi fascia","Add period")}
        </button>
        <button
          class="line action"
          @click=${()=>{this.draft={...this.zone.week[(this.day+6)%7]},this.requestUpdate()}}
        >
          ${c("copy")}${this.t("Copia dal giorno prima","Copy previous day")}
        </button>
      </div>
      <div class="foot">
        <button
          @click=${()=>{this.selected.clear(),this.go("copy")}}
        >
          ${c("copy")}${this.t("Copia in\u2026","Copy to\u2026")}
        </button>
        <button
          class="solid"
          ?disabled=${this.busy}
          @click=${()=>this.saveDay()}
        >
          ${this.t("Salva giornata","Save day")}
        </button>
      </div>`}renderCopy(){return o`<div class="inside checks">
        ${this.days.map((t,e)=>e===this.day?h:o`<label class="line"
                ><input
                  type="checkbox"
                  .checked=${this.selected.has(e)}
                  @change=${()=>{this.selected.has(e)?this.selected.delete(e):this.selected.add(e),this.requestUpdate()}}
                />${t}</label
              >`)}
      </div>
      <div class="foot">
        <button @click=${()=>this.go("day")}>
          ${this.t("Annulla","Cancel")}
        </button>
        <button
          class="solid"
          ?disabled=${this.busy||this.selected.size===0}
          @click=${()=>this.saveDay(this.selected)}
        >
          ${this.t("Salva e copia","Save and copy")}
        </button>
      </div>`}saveDay(t=new Set){let e=this.zone.week.map((i,s)=>s===this.day||t.has(s)?this.draft:i);return this.send("set_program",{week:e})}addBlock(t){let e=k(t).sort((s,a)=>a.size-s.size)[0],i=z[z.indexOf(e.start)+Math.floor(e.size/2)];t[i]=e.preset==="t2"?"t3":"t2",this.requestUpdate()}};if(!customElements.get(R)){customElements.define(R+"-editor",Z),customElements.define(R,lt);let r=window;(r.customCards??=[]).push({type:R,name:"Crono Thermostat",description:"Weekly climate schedule \xB7 Cronotermostato settimanale",preview:!0})}
/*! Bundled license information:

@lit/reactive-element/css-tag.js:
  (**
   * @license
   * Copyright 2019 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

@lit/reactive-element/reactive-element.js:
lit-html/lit-html.js:
lit-element/lit-element.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

lit-html/is-server.js:
  (**
   * @license
   * Copyright 2022 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)
*/

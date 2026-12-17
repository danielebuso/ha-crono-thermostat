var j=globalThis,N=j.ShadowRoot&&(j.ShadyCSS===void 0||j.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,G=Symbol(),pt=new WeakMap,S=class{constructor(t,e,i){if(this._$cssResult$=!0,i!==G)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=e}get styleSheet(){let t=this.o,e=this.t;if(N&&t===void 0){let i=e!==void 0&&e.length===1;i&&(t=pt.get(e)),t===void 0&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),i&&pt.set(e,t))}return t}toString(){return this.cssText}},ct=r=>new S(typeof r=="string"?r:r+"",void 0,G),E=(r,...t)=>{let e=r.length===1?r[0]:t.reduce((i,s,a)=>i+(n=>{if(n._$cssResult$===!0)return n.cssText;if(typeof n=="number")return n;throw Error("Value passed to 'css' function must be a 'css' function result: "+n+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(s)+r[a+1],r[0]);return new S(e,r,G)},ut=(r,t)=>{if(N)r.adoptedStyleSheets=t.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of t){let i=document.createElement("style"),s=j.litNonce;s!==void 0&&i.setAttribute("nonce",s),i.textContent=e.cssText,r.appendChild(i)}},K=N?r=>r:r=>r instanceof CSSStyleSheet?(t=>{let e="";for(let i of t.cssRules)e+=i.cssText;return ct(e)})(r):r;var{is:Tt,defineProperty:Pt,getOwnPropertyDescriptor:Ut,getOwnPropertyNames:Ot,getOwnPropertySymbols:Ht,getPrototypeOf:Rt}=Object,q=globalThis,mt=q.trustedTypes,Dt=mt?mt.emptyScript:"",Lt=q.reactiveElementPolyfillSupport,M=(r,t)=>r,X={toAttribute(r,t){switch(t){case Boolean:r=r?Dt:null;break;case Object:case Array:r=r==null?r:JSON.stringify(r)}return r},fromAttribute(r,t){let e=r;switch(t){case Boolean:e=r!==null;break;case Number:e=r===null?null:Number(r);break;case Object:case Array:try{e=JSON.parse(r)}catch{e=null}}return e}},ft=(r,t)=>!Tt(r,t),gt={attribute:!0,type:String,converter:X,reflect:!1,useDefault:!1,hasChanged:ft};Symbol.metadata??=Symbol("metadata"),q.litPropertyMetadata??=new WeakMap;var v=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,e=gt){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(t,e),!e.noAccessor){let i=Symbol(),s=this.getPropertyDescriptor(t,i,e);s!==void 0&&Pt(this.prototype,t,s)}}static getPropertyDescriptor(t,e,i){let{get:s,set:a}=Ut(this.prototype,t)??{get(){return this[e]},set(n){this[e]=n}};return{get:s,set(n){let c=s?.call(this);a?.call(this,n),this.requestUpdate(t,c,i)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??gt}static _$Ei(){if(this.hasOwnProperty(M("elementProperties")))return;let t=Rt(this);t.finalize(),t.l!==void 0&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(M("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(M("properties"))){let e=this.properties,i=[...Ot(e),...Ht(e)];for(let s of i)this.createProperty(s,e[s])}let t=this[Symbol.metadata];if(t!==null){let e=litPropertyMetadata.get(t);if(e!==void 0)for(let[i,s]of e)this.elementProperties.set(i,s)}this._$Eh=new Map;for(let[e,i]of this.elementProperties){let s=this._$Eu(e,i);s!==void 0&&this._$Eh.set(s,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){let e=[];if(Array.isArray(t)){let i=new Set(t.flat(1/0).reverse());for(let s of i)e.unshift(K(s))}else t!==void 0&&e.push(K(t));return e}static _$Eu(t,e){let i=e.attribute;return i===!1?void 0:typeof i=="string"?i:typeof t=="string"?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),this.renderRoot!==void 0&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){let t=new Map,e=this.constructor.elementProperties;for(let i of e.keys())this.hasOwnProperty(i)&&(t.set(i,this[i]),delete this[i]);t.size>0&&(this._$Ep=t)}createRenderRoot(){let t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return ut(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,e,i){this._$AK(t,i)}_$ET(t,e){let i=this.constructor.elementProperties.get(t),s=this.constructor._$Eu(t,i);if(s!==void 0&&i.reflect===!0){let a=(i.converter?.toAttribute!==void 0?i.converter:X).toAttribute(e,i.type);this._$Em=t,a==null?this.removeAttribute(s):this.setAttribute(s,a),this._$Em=null}}_$AK(t,e){let i=this.constructor,s=i._$Eh.get(t);if(s!==void 0&&this._$Em!==s){let a=i.getPropertyOptions(s),n=typeof a.converter=="function"?{fromAttribute:a.converter}:a.converter?.fromAttribute!==void 0?a.converter:X;this._$Em=s;let c=n.fromAttribute(e,a.type);this[s]=c??this._$Ej?.get(s)??c,this._$Em=null}}requestUpdate(t,e,i,s=!1,a){if(t!==void 0){let n=this.constructor;if(s===!1&&(a=this[t]),i??=n.getPropertyOptions(t),!((i.hasChanged??ft)(a,e)||i.useDefault&&i.reflect&&a===this._$Ej?.get(t)&&!this.hasAttribute(n._$Eu(t,i))))return;this.C(t,e,i)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(t,e,{useDefault:i,reflect:s,wrapped:a},n){i&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,n??e??this[t]),a!==!0||n!==void 0)||(this._$AL.has(t)||(this.hasUpdated||i||(e=void 0),this._$AL.set(t,e)),s===!0&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let t=this.scheduleUpdate();return t!=null&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[s,a]of this._$Ep)this[s]=a;this._$Ep=void 0}let i=this.constructor.elementProperties;if(i.size>0)for(let[s,a]of i){let{wrapped:n}=a,c=this[s];n!==!0||this._$AL.has(s)||c===void 0||this.C(s,void 0,a,c)}}let t=!1,e=this._$AL;try{t=this.shouldUpdate(e),t?(this.willUpdate(e),this._$EO?.forEach(i=>i.hostUpdate?.()),this.update(e)):this._$EM()}catch(i){throw t=!1,this._$EM(),i}t&&this._$AE(e)}willUpdate(t){}_$AE(t){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(t){}firstUpdated(t){}};v.elementStyles=[],v.shadowRootOptions={mode:"open"},v[M("elementProperties")]=new Map,v[M("finalized")]=new Map,Lt?.({ReactiveElement:v}),(q.reactiveElementVersions??=[]).push("2.1.2");var st=globalThis,vt=r=>r,I=st.trustedTypes,bt=I?I.createPolicy("lit-html",{createHTML:r=>r}):void 0,kt="$lit$",$=`lit$${Math.random().toFixed(9).slice(2)}$`,At="?"+$,jt=`<${At}>`,w=document,P=()=>w.createComment(""),U=r=>r===null||typeof r!="object"&&typeof r!="function",at=Array.isArray,Nt=r=>at(r)||typeof r?.[Symbol.iterator]=="function",J=`[ 	
\f\r]`,T=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,$t=/-->/g,yt=/>/g,y=RegExp(`>|${J}(?:([^\\s"'>=/]+)(${J}*=${J}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),xt=/'/g,wt=/"/g,Ct=/^(?:script|style|textarea|title)$/i,rt=r=>(t,...e)=>({_$litType$:r,strings:t,values:e}),o=rt(1),Xt=rt(2),Jt=rt(3),_=Symbol.for("lit-noChange"),h=Symbol.for("lit-nothing"),_t=new WeakMap,x=w.createTreeWalker(w,129);function zt(r,t){if(!at(r)||!r.hasOwnProperty("raw"))throw Error("invalid template strings array");return bt!==void 0?bt.createHTML(t):t}var qt=(r,t)=>{let e=r.length-1,i=[],s,a=t===2?"<svg>":t===3?"<math>":"",n=T;for(let c=0;c<e;c++){let l=r[c],u,m,p=-1,f=0;for(;f<l.length&&(n.lastIndex=f,m=n.exec(l),m!==null);)f=n.lastIndex,n===T?m[1]==="!--"?n=$t:m[1]!==void 0?n=yt:m[2]!==void 0?(Ct.test(m[2])&&(s=RegExp("</"+m[2],"g")),n=y):m[3]!==void 0&&(n=y):n===y?m[0]===">"?(n=s??T,p=-1):m[1]===void 0?p=-2:(p=n.lastIndex-m[2].length,u=m[1],n=m[3]===void 0?y:m[3]==='"'?wt:xt):n===wt||n===xt?n=y:n===$t||n===yt?n=T:(n=y,s=void 0);let b=n===y&&r[c+1].startsWith("/>")?" ":"";a+=n===T?l+jt:p>=0?(i.push(u),l.slice(0,p)+kt+l.slice(p)+$+b):l+$+(p===-2?c:b)}return[zt(r,a+(r[e]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),i]},O=class r{constructor({strings:t,_$litType$:e},i){let s;this.parts=[];let a=0,n=0,c=t.length-1,l=this.parts,[u,m]=qt(t,e);if(this.el=r.createElement(u,i),x.currentNode=this.el.content,e===2||e===3){let p=this.el.content.firstChild;p.replaceWith(...p.childNodes)}for(;(s=x.nextNode())!==null&&l.length<c;){if(s.nodeType===1){if(s.hasAttributes())for(let p of s.getAttributeNames())if(p.endsWith(kt)){let f=m[n++],b=s.getAttribute(p).split($),L=/([.?@])?(.*)/.exec(f);l.push({type:1,index:a,name:L[2],strings:b,ctor:L[1]==="."?Q:L[1]==="?"?tt:L[1]==="@"?et:C}),s.removeAttribute(p)}else p.startsWith($)&&(l.push({type:6,index:a}),s.removeAttribute(p));if(Ct.test(s.tagName)){let p=s.textContent.split($),f=p.length-1;if(f>0){s.textContent=I?I.emptyScript:"";for(let b=0;b<f;b++)s.append(p[b],P()),x.nextNode(),l.push({type:2,index:++a});s.append(p[f],P())}}}else if(s.nodeType===8)if(s.data===At)l.push({type:2,index:a});else{let p=-1;for(;(p=s.data.indexOf($,p+1))!==-1;)l.push({type:7,index:a}),p+=$.length-1}a++}}static createElement(t,e){let i=w.createElement("template");return i.innerHTML=t,i}};function A(r,t,e=r,i){if(t===_)return t;let s=i!==void 0?e._$Co?.[i]:e._$Cl,a=U(t)?void 0:t._$litDirective$;return s?.constructor!==a&&(s?._$AO?.(!1),a===void 0?s=void 0:(s=new a(r),s._$AT(r,e,i)),i!==void 0?(e._$Co??=[])[i]=s:e._$Cl=s),s!==void 0&&(t=A(r,s._$AS(r,t.values),s,i)),t}var Y=class{constructor(t,e){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){let{el:{content:e},parts:i}=this._$AD,s=(t?.creationScope??w).importNode(e,!0);x.currentNode=s;let a=x.nextNode(),n=0,c=0,l=i[0];for(;l!==void 0;){if(n===l.index){let u;l.type===2?u=new H(a,a.nextSibling,this,t):l.type===1?u=new l.ctor(a,l.name,l.strings,this,t):l.type===6&&(u=new it(a,this,t)),this._$AV.push(u),l=i[++c]}n!==l?.index&&(a=x.nextNode(),n++)}return x.currentNode=w,s}p(t){let e=0;for(let i of this._$AV)i!==void 0&&(i.strings!==void 0?(i._$AI(t,i,e),e+=i.strings.length-2):i._$AI(t[e])),e++}},H=class r{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,e,i,s){this.type=2,this._$AH=h,this._$AN=void 0,this._$AA=t,this._$AB=e,this._$AM=i,this.options=s,this._$Cv=s?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode,e=this._$AM;return e!==void 0&&t?.nodeType===11&&(t=e.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,e=this){t=A(this,t,e),U(t)?t===h||t==null||t===""?(this._$AH!==h&&this._$AR(),this._$AH=h):t!==this._$AH&&t!==_&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):Nt(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==h&&U(this._$AH)?this._$AA.nextSibling.data=t:this.T(w.createTextNode(t)),this._$AH=t}$(t){let{values:e,_$litType$:i}=t,s=typeof i=="number"?this._$AC(t):(i.el===void 0&&(i.el=O.createElement(zt(i.h,i.h[0]),this.options)),i);if(this._$AH?._$AD===s)this._$AH.p(e);else{let a=new Y(s,this),n=a.u(this.options);a.p(e),this.T(n),this._$AH=a}}_$AC(t){let e=_t.get(t.strings);return e===void 0&&_t.set(t.strings,e=new O(t)),e}k(t){at(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,i,s=0;for(let a of t)s===e.length?e.push(i=new r(this.O(P()),this.O(P()),this,this.options)):i=e[s],i._$AI(a),s++;s<e.length&&(this._$AR(i&&i._$AB.nextSibling,s),e.length=s)}_$AR(t=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);t!==this._$AB;){let i=vt(t).nextSibling;vt(t).remove(),t=i}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}},C=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,e,i,s,a){this.type=1,this._$AH=h,this._$AN=void 0,this.element=t,this.name=e,this._$AM=s,this.options=a,i.length>2||i[0]!==""||i[1]!==""?(this._$AH=Array(i.length-1).fill(new String),this.strings=i):this._$AH=h}_$AI(t,e=this,i,s){let a=this.strings,n=!1;if(a===void 0)t=A(this,t,e,0),n=!U(t)||t!==this._$AH&&t!==_,n&&(this._$AH=t);else{let c=t,l,u;for(t=a[0],l=0;l<a.length-1;l++)u=A(this,c[i+l],e,l),u===_&&(u=this._$AH[l]),n||=!U(u)||u!==this._$AH[l],u===h?t=h:t!==h&&(t+=(u??"")+a[l+1]),this._$AH[l]=u}n&&!s&&this.j(t)}j(t){t===h?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}},Q=class extends C{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===h?void 0:t}},tt=class extends C{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==h)}},et=class extends C{constructor(t,e,i,s,a){super(t,e,i,s,a),this.type=5}_$AI(t,e=this){if((t=A(this,t,e,0)??h)===_)return;let i=this._$AH,s=t===h&&i!==h||t.capture!==i.capture||t.once!==i.once||t.passive!==i.passive,a=t!==h&&(i===h||s);s&&this.element.removeEventListener(this.name,this,i),a&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}},it=class{constructor(t,e,i){this.element=t,this.type=6,this._$AN=void 0,this._$AM=e,this.options=i}get _$AU(){return this._$AM._$AU}_$AI(t){A(this,t)}};var It=st.litHtmlPolyfillSupport;It?.(O,H),(st.litHtmlVersions??=[]).push("3.3.3");var St=(r,t,e)=>{let i=e?.renderBefore??t,s=i._$litPart$;if(s===void 0){let a=e?.renderBefore??null;i._$litPart$=s=new H(t.insertBefore(P(),a),a,void 0,e??{})}return s._$AI(r),s};var nt=globalThis,g=class extends v{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=St(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return _}};g._$litElement$=!0,g.finalized=!0,nt.litElementHydrateSupport?.({LitElement:g});var Bt=nt.litElementPolyfillSupport;Bt?.({LitElement:g});(nt.litElementVersions??=[]).push("4.2.2");var z=Array.from({length:48},(r,t)=>String(Math.floor(t/2)).padStart(2,"0")+(t%2?":30":":00")),R=r=>"var(--"+(r==="off"?"t0":r)+")";function k(r){let t=Object.keys(r).sort();return t.map((e,i)=>({start:e,preset:r[e],end:t[i+1]||"24:00",size:(t[i+1]?z.indexOf(t[i+1]):48)-z.indexOf(e)}))}function B(r,t=new Date){let e=Object.fromEntries(new Intl.DateTimeFormat("en-GB",{timeZone:r,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(t).map(s=>[s.type,s.value])),i=Date.UTC(+e.year,+e.month-1,+e.day);return{day:(new Date(i).getUTCDay()+6)%7,date:i,time:e.hour+":"+e.minute,percent:(+e.hour*60+ +e.minute)/14.4}}function Z(r,t=!0){return o`<span class="needle"></span
    >${t?o`<span class="moment">${r.time}</span>`:h}`}function ot(r,t){return o`<span class="graph" style=${"--hour:"+t.percent+"%"}>
    <span class="graphlabels"
      ><span>T3</span><span>T2</span><span>T1</span></span
    >
    <span class="span"
      ><span class="bars">
        ${k(r).flatMap(({size:e,preset:i})=>Array.from({length:e},()=>o`<span class="bar" style=${"--tone:"+R(i)+";--size:"+{off:4,t1:22,t2:44,t3:66}[i]+"px"}></span>`))}
        ${Z(t,!1)}</span
      >${Zt(t)}</span
    >
  </span>`}function Zt(r){let{percent:t,time:e}=r;return o`<span class="marks">
    ${[0,6,12,18,24].map(i=>{let s=i/24*100,a=i===0||i===24;return Math.abs(s-t)<(a?14.5:12)?h:o`<span style="left:clamp(7px, ${s}%, 100% - 7px)"
        >${String(i).padStart(2,"0")}</span
      >`})}
    <span class="at-now">${e}</span>
  </span>`}function V(r,t,e,i,s=!0){return o`<span
    class="track ${t===e.day?"":"reference"}"
    style=${"--hour:"+e.percent+"%"}
  >
    <span class="strip"
      >${k(r).map(a=>o`<span title=${a.start+" \xB7 "+i(a.preset)} style=${"flex:"+a.size+";background:"+R(a.preset)}></span>`)}</span
    >${Z(e,s)}
  </span>`}function lt(r,t,e){let{min_temp:i=7,max_temp:s=35}=e,a=e.target_temp_step||.5,n=(r-i)/a,c=Math.floor((s-i)/a+1e-6),l=t===1?Math.floor(n+1e-6)+1:Math.ceil(n-1e-6)-1;return+(i+Math.max(0,Math.min(c,l))*a).toFixed(6)}var Et=E`
  :host {
    --ha-ink: var(--primary-text-color, #202124);
    --ha-paper: var(--card-background-color, #fff);
    --ha-sub: var(--secondary-text-color, #62676d);
    --ha-line: var(--divider-color, #e0e4e6);
    --ha-base: var(--secondary-background-color, #f2f5f7);
    --ha-blue: color-mix(
      in srgb,
      var(--primary-color, #039be5) 72%,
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
    font: 400 14px/1.4 var(--primary-font-family, Roboto, sans-serif);
    font-variant-numeric: tabular-nums;
  }
  * {
    box-sizing: border-box;
  }
  ha-card {
    display: block;
    color: inherit;
    font: inherit;
    container-type: inline-size;
  }
  dialog {
    background: var(--ha-paper);
    color: var(--ha-ink);
    border: 1px solid var(--ha-line);
    border-radius: var(--ha-card-border-radius, 12px);
    padding: 0;
    max-width: calc(100vw - 20px);
    width: 454px;
    max-height: 90dvh;
    overflow-y: auto;
    container-type: inline-size;
    margin: auto;
  }
  dialog::backdrop {
    background: rgba(0, 0, 0, 0.4);
  }
  :is(button, select) {
    color: inherit;
    font: inherit;
    border: 0;
    background: transparent;
    padding: 0;
    min-height: 44px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    cursor: pointer;
  }
  button:disabled {
    opacity: 0.42;
    cursor: default;
  }
  :is(button, select):hover:not(:disabled) {
    background: var(--ha-base);
  }
  svg {
    width: 20px;
    height: 20px;
    flex-shrink: 0;
    display: block;
  }
  :is(.row, .head, .foot, .readings, .marks, .picker, .steps) {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  :is(.row, .marks, .head, .readings) {
    justify-content: space-between;
  }
  .head {
    padding: 6px var(--pad) 4px;
    min-height: 54px;
  }
  .head strong {
    font-size: 17px;
    font-weight: 500;
    flex: 1;
  }
  .sub {
    color: var(--ha-sub);
    font-size: 13px;
  }
  .picker {
    gap: 6px;
    position: relative;
    font-size: 18px;
    font-weight: 500;
  }
  .picker > svg:first-child {
    color: var(--ha-blue);
    width: 23px;
    height: 23px;
  }
  .inside {
    padding: 0 var(--pad) 14px;
  }
  .zone .head {
    padding: 3px var(--pad) 5px;
  }
  .readings {
    align-items: flex-start;
  }
  .meter {
    text-align: center;
    min-width: 0;
    flex: 1;
  }
  .meter .sub,
  .mode-heading {
    display: flex;
    align-items: flex-end;
    justify-content: center;
    line-height: 22px;
    height: 26px;
  }
  .meter + .meter {
    flex: 1.28;
    border-left: 1px solid var(--ha-line);
  }
  .steps {
    justify-content: center;
    gap: 6px;
    margin-top: 3px;
    height: 50px;
  }
  .value {
    font-size: 36px;
    font-weight: 400;
    line-height: 1.2;
    letter-spacing: -1px;
    white-space: nowrap;
  }
  .steps small {
    font-size: 19px;
    vertical-align: top;
    line-height: 1.7;
    letter-spacing: 0;
    margin-left: 2px;
  }
  .round {
    border-radius: 50%;
    min-width: 44px;
    color: var(--ha-blue);
    font-size: 24px;
  }
  .steps .round {
    background: var(--ha-tint);
  }
  .hot {
    color: var(--ha-heat);
  }
  .dot {
    display: inline-block;
    width: 10px;
    height: 10px;
    background: var(--tone);
    border-radius: 3px;
    flex: none;
  }
  .tag {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    white-space: nowrap;
  }
  .chartbtn,
  .paused {
    margin-top: 24px;
    width: 100%;
    border-radius: 4px;
  }
  .chartbtn {
    display: block;
    text-align: left;
  }
  .zone .inside {
    padding-bottom: 10px;
  }
  .state {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: 13px;
    font-weight: 500;
    white-space: nowrap;
    color: var(--ha-sub);
  }
  .state svg {
    width: 16px;
    height: 16px;
  }
  .state.hot {
    color: var(--ha-heat);
  }
  .mode,
  .shortcuts button {
    position: relative;
    isolation: isolate;
    font-weight: 500;
    color: var(--ha-blue);
    border-radius: 6px;
  }
  .mode::before,
  .shortcuts button::before {
    content: "";
    position: absolute;
    border-radius: inherit;
    z-index: -1;
  }
  .mode:hover:not(:disabled),
  .shortcuts button:hover:not(:disabled) {
    background: transparent;
  }
  .mode {
    /* Expand the touch area without moving the label or the set point. */
    padding: 24px 9px 2px;
    margin-block: -2px;
    gap: 5px;
    min-width: 58px;
  }
  .mode:hover::before {
    inset: 20px 0 0;
    background: var(--ha-base);
  }
  .mode svg {
    width: 17px;
    height: 17px;
  }
  .mode svg:last-child {
    width: 15px;
    height: 15px;
  }

  /* Keep the same graph in the grid so overrides never resize the card. */
  .paused {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    isolation: isolate;
    overflow: hidden;
  }
  .paused > * {
    grid-area: 1 / 1;
  }
  .paused .backdrop {
    filter: blur(3.2px);
    opacity: 0.22;
    pointer-events: none;
  }
  .overlay,
  .when,
  .shortcuts {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
  }
  .overlay {
    z-index: 1;
    flex-direction: column;
  }
  .when {
    font-size: 15px;
    line-height: 24px;
  }
  .when strong {
    font-size: 17px;
    font-weight: 500;
  }
  .when svg {
    margin-right: 3px;
  }
  button.when {
    margin-block: -4px;
    padding: 0 8px;
    border-radius: 6px;
    color: var(--ha-ink);
  }
  button.when svg:last-child {
    width: 16px;
    height: 16px;
    margin-right: 0;
  }
  .overlay svg {
    width: 18px;
    height: 18px;
  }
  .shortcuts {
    gap: 8px;
  }
  .shortcuts button {
    min-width: 44px;
    padding: 0 12px;
    gap: 6px;
  }
  .shortcuts button::before {
    inset: 4px 0;
    background: var(--ha-paper);
  }
  .shortcuts button:hover:not(:disabled)::before {
    background: var(--ha-tint);
  }
  .shortcuts .calendar {
    padding: 0;
  }
  .calendar svg {
    width: 20px;
    height: 20px;
  }
  @container (max-width:410px) {
    .state {
      font-size: 12px;
    }
    .mode {
      font-size: 13px;
      padding-inline: 6px;
    }
    .picker {
      font-size: 17px;
    }
    .readline,
    .shortcuts button {
      font-size: 13px;
    }
  }
  .head .close {
    color: var(--ha-sub);
  }
  .head strong small {
    display: block;
    font-weight: 400;
    font-size: 12px;
    color: var(--ha-sub);
  }
  .graph {
    display: flex;
    gap: 9px;
    align-items: flex-start;
  }
  .graphlabels {
    display: grid;
    grid-template-rows: repeat(3, 22px);
    align-items: center;
    color: var(--ha-sub);
    font-size: 12px;
    font-weight: 500;
  }
  .span {
    flex: 1;
    min-width: 0;
  }
  .bars {
    position: relative;
    display: flex;
    align-items: end;
    height: 77px;
    background: repeating-linear-gradient(
        to top,
        transparent 0 21px,
        var(--ha-line) 21px 22px
      )
      0 -11px/100% 100%;
  }
  .bar {
    flex: 1;
    height: var(--size);
    background: var(--tone);
  }
  .bar:nth-child(even):not(:nth-child(48)) {
    margin-right: 2px;
  }
  .needle {
    background: var(--ha-ink);
    position: absolute;
    width: 2px;
    top: -5px;
    bottom: -3px;
    left: var(--hour);
    transform: translateX(-1px);
    pointer-events: none;
  }
  .needle::before {
    content: "";
    position: absolute;
    height: 6px;
    width: 6px;
    border-radius: 50%;
    background: inherit;
    left: -2px;
    top: -1px;
  }
  .moment {
    position: absolute;
    left: clamp(18px, var(--hour), calc(100% - 18px));
    top: -24px;
    transform: translateX(-50%);
    font-size: 12px;
    font-weight: 500;
    line-height: 16px;
    color: var(--ha-ink);
  }
  .track {
    display: flex;
    flex: 1;
    position: relative;
    min-width: 0;
  }
  .track.reference .needle {
    width: 1px;
    top: -2px;
    bottom: -2px;
    opacity: 0.65;
  }
  .reference .needle:before {
    display: none;
  }
  .rail {
    padding-top: 27px;
  }
  .weektime {
    position: relative;
    height: 22px;
    margin: 6px 27px 0 50px;
  }
  .weektime .moment {
    top: 0;
  }
  .weektime .needle {
    top: 17px;
    bottom: 0;
  }
  .readline {
    display: flex;
    gap: 6px;
    align-items: center;
    justify-content: space-between;
    min-height: 44px;
    border-bottom: 1px solid var(--ha-line);
    padding: 0 6px;
  }
  .readline .time {
    min-width: 35%;
  }
  .readline .tag {
    flex: 1;
  }
  .readline.active {
    background: var(--ha-tint);
    font-weight: 500;
    border-radius: 5px;
  }
  .readline:last-child {
    border-bottom: 0;
  }
  .marks {
    position: relative;
    display: block;
    height: 24px;
    font-size: 12px;
    color: var(--ha-sub);
  }
  .marks span {
    position: absolute;
    top: 5px;
    transform: translateX(-50%);
  }
  .marks .at-now {
    left: clamp(18px, var(--hour), calc(100% - 18px));
    font-weight: 600;
    color: var(--ha-ink);
  }
  .foot {
    border-top: 1px solid var(--ha-line);
    padding: 4px 8px;
    gap: 4px;
  }
  .foot button {
    flex: 1;
    border-radius: 6px;
    font-weight: 500;
    color: var(--ha-blue);
  }
  .foot .solid {
    background: var(--ha-blue);
    color: var(--ha-paper);
  }
  .foot .solid:hover:not(:disabled) {
    background: color-mix(in srgb, var(--ha-blue) 88%, var(--ha-ink));
  }
  .pref {
    padding: 10px 0 6px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
  }
  .pref .steps {
    margin: 0;
  }
  .modepick {
    padding: 10px;
    min-height: 62px;
    gap: 12px;
    border-radius: 6px;
  }
  .modepick span {
    flex: 1;
  }
  .modepick small {
    display: block;
    color: var(--ha-sub);
    font-weight: 400;
    font-size: 13px;
    margin-top: 3px;
  }
  .preview-info {
    margin: 4px 0 8px;
  }
  .modenote {
    margin: 10px 0 0;
    font-size: 13px;
    color: var(--ha-sub);
  }
  .action svg {
    height: 16px;
    width: 16px;
  }
  .line .tag {
    min-width: 0;
  }
  option {
    background: var(--ha-paper);
    color: var(--ha-ink);
  }
  .action {
    color: var(--ha-blue);
    font-weight: 500;
    border-radius: 5px;
    padding: 0 6px;
  }
  .line {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    min-height: 48px;
    text-align: left;
    border-bottom: 1px solid var(--ha-line);
  }
  .line:last-child {
    border-bottom: 0;
  }
  .line > svg:last-child {
    width: 17px;
    color: var(--ha-sub);
  }
  .strip {
    display: flex;
    height: 17px;
    flex: 1;
    min-width: 0;
    border-radius: 4px;
    overflow: hidden;
  }
  .day {
    width: 40px;
  }
  .today {
    color: var(--ha-blue);
    font-weight: 600;
  }
  .key {
    display: flex;
    gap: 8px 18px;
    flex-wrap: wrap;
    justify-content: center;
    margin: 15px 0 3px;
    font-size: 13px;
  }
  .slots {
    margin-top: 12px;
  }
  .slots .line {
    justify-content: space-between;
    gap: 6px;
  }
  .line[aria-pressed="true"] {
    background: var(--ha-tint);
    font-weight: 500;
  }
  .steps + .opt {
    margin-top: 8px;
  }
  .opt {
    padding: 0 10px;
    justify-content: flex-start;
  }
  .temp {
    min-width: 72px;
    text-align: center;
    font-size: 20px;
    font-weight: 500;
  }
  .checks {
    margin-bottom: 10px;
  }
  .checks .line {
    justify-content: flex-start;
  }
  input {
    accent-color: var(--ha-blue);
    width: 19px;
    height: 19px;
  }
  @container (max-width:410px) {
    .head,
    .inside {
      --pad: 13px;
    }
    .value {
      font-size: 29px;
    }
    .steps small {
      font-size: 15px;
    }
    .readings,
    .steps {
      gap: 3px;
    }
    .meter + .meter {
      border: 0;
      flex: 1.55;
    }
    .foot button {
      gap: 5px;
      font-size: 13px;
    }
    .head strong {
      font-size: 16px;
    }
    .slots .line {
      font-size: 13px;
    }
    .head {
      gap: 6px;
    }
    .graphlabels {
      font-size: 11px;
    }
    .bar:nth-child(even):not(:nth-child(48)) {
      margin-right: 1px;
    }
    .temp {
      min-width: 60px;
      font-size: 18px;
    }
    .key {
      gap: 7px 12px;
    }
    .pref {
      font-size: 13px;
    }
    .head .round {
      min-width: 38px;
    }
  }
  @container (max-width:302px) {
    .value {
      font-size: 26px;
    }
    .steps .round {
      min-width: 41px;
    }
    .head,
    .inside {
      --pad: 9px;
    }
    .readline,
    .slots .line {
      font-size: 12px;
    }
    .pref {
      flex-wrap: wrap;
    }
  }

  .head .picker {
    overflow: hidden;
    min-width: 0;
  }
  .picker span {
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
  .head .close {
    margin-left: auto;
  }
  dialog .head,
  dialog .foot {
    position: sticky;
    z-index: 2;
    background: var(--ha-paper);
  }
  dialog .head {
    top: 0;
    padding-top: 8px;
  }
  dialog .foot {
    bottom: 0;
  }
  .error {
    color: var(--error-color, #b00020);
    padding: 10px var(--pad);
  }
  button.line {
    justify-content: flex-start;
  }
  button.preview {
    font-size: 13px;
    color: var(--ha-sub);
  }
  button:focus-visible,
  select:focus-visible {
    outline: 2px solid var(--ha-blue);
    outline-offset: -2px;
  }
  label.line {
    cursor: pointer;
  }
  select.field {
    display: block;
    width: 100%;
    color: var(--ha-ink);
    border-radius: 5px;
    font: inherit;
    background: var(--ha-base);
    padding: 0 10px;
  }
  .slots .line {
    display: grid;
    grid-template-columns: 1fr 1.4fr 41px;
    padding: 4px 0;
  }
  .slots select.field {
    font-size: 15px;
  }
  .slots .round {
    min-width: 40px;
  }
  @container (max-width:350px) {
    .head .picker {
      font-size: 16px;
    }
  }
`;function ht(r){return Object.entries(r.states).filter(([t,e])=>t.startsWith("sensor.")&&e.attributes.crono_source)}var W=class extends g{static styles=E`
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
        ${ht(this.hass).map(([t,e])=>o`<option value=${t} ?selected=${this.config.entity===t}>${e.attributes.zone}</option>`)}
      </select></label
    >`}};var Vt={power:"M12 2v10M6.5 5.5a9 9 0 1 0 11 0",resume:"M4 10a8 8 0 1 1 1.8 7M4 4v6h6M12 8v5l3 2",idle:"M9 5v14m6-14v14",close:"m6 6 12 12M6 18 18 6",house:"m3 11 9-8 9 8M5 10v11h14V10M10 21v-7h4v7",away:"M4 7h16q1 0 1 1v11H3V8q0-1 1-1ZM9 7V4h6v3m-8 0v12m10-12v12",hand:"M9 12V5a1.5 1.5 0 0 1 3 0v6-8a1.5 1.5 0 0 1 3 0v8-6a1.5 1.5 0 0 1 3 0v7-3a1.5 1.5 0 0 1 3 0v6c0 3-2 6-5 6h-4c-2 0-3-1-4-2l-5-7q1-3 4 0l2 2Z",thermo:"M14 13.5V5a3 3 0 0 0-6 0v8.5a5 5 0 1 0 6 0ZM11 9v8m0 0v.5M18 5h2m-2 4h1",down:"m6 9 6 6 6-6",right:"m9 6 6 6-6 6",back:"M20 12H4m7 7-7-7 7-7",flame:"M12 22c5 0 8-3.5 8-8 0-3.5-2-6-4-7 0 2-1 3-2 3 1-4-2-7-4-8 .5 5-6 7-6 12 0 4.5 3 8 8 8ZM12 21c-4-1-3-5-1-7 0 2 3 2 3 5a2 2 0 0 1-2 2Z",cal:"M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM7 3v4m10-4v4M3 10h18M7 14h2m3 0h1m3 0h1M7 17h2m3 0h1",tune:"M3 6h3m4 0h11M3 12h10m4 0h4M3 18h5m4 0h9M6 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0m7 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0m-5 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0",clock:"M12 3a9 9 0 1 1 0 18 9 9 0 1 1 0-18M12 7v5l3 2",check:"m4 12 5 5L20 6",copy:"M8 8h12v13H8zM4 16V4h11",add:"M12 5v14M5 12h14"},d=r=>o`<svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.85"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path d="${Vt[r]}" />
  </svg>`;var Mt=["t1","t2","t3","off"],F={program:"cal",manual:"hand",away:"away",off:"power"},D="crono-thermostat-card",dt=class extends g{static styles=Et;static properties={page:{state:!0},busy:{state:!0},error:{state:!0},quickTarget:{state:!0}};static getConfigElement(){return document.createElement(D+"-editor")}static getStubConfig(t){return{entity:ht(t)[0]?.[0]??""}}getCardSize(){return 5}getGridOptions(){return{columns:12,rows:"auto",min_columns:6}}ha;entity="";timer;today=B("UTC");draft=[];levels;day=0;selected=new Set;manualDraft;duration="next";onZoneUpdate;setConfig(t){this.entity!==t.entity&&(this.quickTarget=void 0,this.close()),this.entity=t.entity,this.requestUpdate()}set hass(t){let e=this.ha,i=e?.states[this.entity],s=t.states[this.entity]?.attributes,a=s?.crono_source;this.ha=t,(!s?.control||s.mode!=="manual"&&s.mode!=="program"||i?.attributes.mode==="manual"&&s.mode!=="manual")&&(this.quickTarget=void 0,this.page==="manual"&&this.close()),i!==t.states[this.entity]&&this.onZoneUpdate?.(),(!e||i!==t.states[this.entity]||a&&e.states[a]!==t.states[a]||e.user?.is_admin!==t.user?.is_admin||e.language!==t.language||e.config.time_zone!==t.config.time_zone)&&this.requestUpdate()}connectedCallback(){super.connectedCallback(),this.tick()}disconnectedCallback(){clearTimeout(this.timer),super.disconnectedCallback()}tick(){this.requestUpdate(),this.timer=window.setTimeout(()=>this.tick(),60030-Date.now()%6e4)}get zone(){return this.ha.states[this.entity].attributes}get climate(){return this.ha.states[this.zone.crono_source]}get source(){return this.climate?.attributes??{}}get target(){let{control:t,mode:e,levels:i,target:s,command_error:a}=this.zone;if(t&&e==="off")return null;if(t&&e==="away")return i.away;if(this.climate?.state==="off")return null;if(t&&this.online&&!a){if(this.quickTarget!=null)return this.quickTarget;if(e==="manual")return s??this.source.temperature}return this.source.temperature}get online(){return!!this.climate&&!["unavailable","unknown"].includes(this.climate.state)}get tz(){return this.ha.config.time_zone}t(t,e){return this.ha?.language?.startsWith("it")?t:e}get days(){return this.t("Luned\xEC Marted\xEC Mercoled\xEC Gioved\xEC Venerd\xEC Sabato Domenica","Monday Tuesday Wednesday Thursday Friday Saturday Sunday").split(" ")}name(t){return{t1:this.t("Notte","Night"),t2:this.t("Giorno","Day"),t3:"Comfort",off:"Off",away:this.t("Assente","Away")}[t]}modeName(t){return{program:this.t("Programma","Schedule"),manual:this.t("Manuale","Manual"),away:this.t("Assente","Away"),off:"Off"}[t]}deg(t){return t.toLocaleString(this.ha?.language,{minimumFractionDigits:1,maximumFractionDigits:2})}value(t){return t==null?"\u2014":o`${this.deg(t)}<small>°C</small>`}temp(t){return t==="off"?"Off":this.deg(this.zone.levels[t])+" \xB0C"}tag(t,e=!0){return o`<span class="tag"
      ><span class="dot" style=${"--tone:"+R(t)}></span
      >${t.toUpperCase()}${e&&t!=="off"?" \xB7 "+this.name(t):""}</span
    >`}render(){if(!this.ha)return h;let t=this.ha.states[this.entity];if(!t?.attributes.crono_source||!t.attributes.week)return o`<ha-card
        ><div class="error">
          ${this.t("Seleziona una zona Crono disponibile.","Select an available Crono zone.")}
        </div></ha-card
      >`;this.today=B(this.tz);let e=this.zone,i=this.target;return o`<ha-card class="zone">
        <div class="head">
          <div class="picker">${d("thermo")}<span>${e.zone}</span></div>
          ${this.status()}
        </div>
        <div class="inside">
          <div class="readings">
            <div class="meter">
              <div class="sub">${this.t("Ambiente","Room")}</div>
              <div class="steps">
                <span class="value"
                  >${this.value(this.source.current_temperature)}</span
                >
              </div>
            </div>
            <div class="meter">
              <div class="mode-heading">${this.modeControl()}</div>
              ${e.control&&this.online&&i!=null&&e.mode!=="away"?this.stepper(i,s=>this.adjustTarget(s),!0):o`<div class="steps">
                      <span class="value">${this.value(i)}</span>
                    </div>`}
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
      >${d(e?"power":t?"flame":this.source.hvac_action==="idle"?"idle":"thermo")}
      ${e?this.t("Spento","Off"):t?this.t("In funzione","Heating"):this.source.hvac_action==="idle"?this.t("In attesa","Idle"):this.t("Acceso","On")}</span
    >`}modeControl(){let{control:t,mode:e}=this.zone,i=t?e:"program";return o`<button
      class="mode ${t?"":"preview"}"
      aria-haspopup="dialog"
      @click=${()=>this.open(t?"modes":"preview")}
    >
      ${i==="off"?h:d(F[i])}
      ${t?this.modeName(e):this.t("Anteprima","Preview")}
      ${d("down")}
    </button>`}durationLabel(t=this.zone.until){if(this.zone.mode==="away")return this.t("Fino al rientro","Until return");if(!t)return this.t("Fino alla riattivazione","Until resumed");let e=B(this.tz,new Date(t)),i=this.t("Fino alle","Until");if(e.date===this.today.date+864e5)i=this.t("Fino a domani","Until tomorrow");else if(e.date!==this.today.date){let s=this.days[e.day];i=this.t("Fino a "+s.toLowerCase(),"Until "+s)}return o`${i} <strong>${e.time}</strong>`}timeline(t){let{control:e,mode:i}=this.zone;if(!e||i==="program")return o`<button
        class="chartbtn"
        aria-label=${this.t("Oggi \xB7 Apri programma e temperature","Today \xB7 Open schedule and temperatures")}
        aria-haspopup="dialog"
        @click=${()=>this.open("overview")}
      >
        ${ot(t,this.today)}
      </button>`;let s=this.t("Apri il programma di oggi","Open today's schedule");return o`<div class="paused">
      <div class="backdrop" aria-hidden="true">${ot(t,this.today)}</div>
      <div class="overlay">
        ${i==="manual"?o`<button
                class="when"
                aria-haspopup="dialog"
                title=${this.t("Modifica durata","Change duration")}
                @click=${()=>this.openManual()}
              >
                ${d("hand")}${this.durationLabel()}${d("down")}
              </button>`:o`<div class="when" aria-live="polite">
                ${d(F[i])}${this.durationLabel()}
              </div>`}
        <div class="shortcuts">
          <button
            class="calendar"
            aria-label=${s}
            title=${s}
            aria-haspopup="dialog"
            @click=${()=>this.open("overview")}
          >
            ${d("cal")}
          </button>
          <button
            ?disabled=${this.busy}
            @click=${()=>this.send("set_mode",{mode:"program"})}
          >
            ${d("resume")}${this.t("Riprendi","Resume")}
          </button>
        </div>
      </div>
    </div>`}stepper(t,e,i=!1){let s=t??this.zone.levels.t2,a=lt(s,-1,this.source),n=lt(s,1,this.source);return o`<div class="steps">
      <button
        class="round"
        aria-label=${this.t("Abbassa","Decrease")}
        ?disabled=${a>=s}
        @click=${()=>e(a)}
      >
        −
      </button>
      <span class=${i?"value":"temp"}>${this.value(t)}</span>
      <button
        class="round"
        aria-label=${this.t("Alza","Increase")}
        ?disabled=${n<=s}
        @click=${()=>e(n)}
      >
        +
      </button>
    </div>`}get modal(){return this.shadowRoot?.querySelector("dialog")}backdrop(t){let e=this.modal;if(t.target!==e)return;let i=e.getBoundingClientRect();(t.clientX<i.left||t.clientX>i.right||t.clientY<i.top||t.clientY>i.bottom)&&this.close()}open(t){this.draft=structuredClone(this.zone.week),this.levels={...this.zone.levels},this.day=this.today.day,this.go(t)}hasChanges(){return new Set(this.zone.week.flatMap(t=>Object.values(t))).size>1}async adjustTarget(t){if(this.quickTarget!=null){this.quickTarget=t;return}if(this.busy)return;this.quickTarget=t;let{mode:e,crono_source:i}=this.zone,s=e==="manual"?"adjust":"auto";for(;this.quickTarget!=null;){let a=this.quickTarget;if(await this.send("set_mode",{mode:"manual",temperature:a,duration:s}),this.error||!this.isConnected||this.quickTarget==null||((this.zone.mode!=="manual"||this.zone.target!==a)&&await this.waitForZoneUpdate(),this.quickTarget===a||!this.isConnected))break;let n=this.ha?.states[this.entity]?.attributes;if(n?.mode!=="manual"||n.crono_source!==i||n.target!==a)break;s="adjust"}this.quickTarget=void 0}async waitForZoneUpdate(){await new Promise(t=>{let e=window.setTimeout(t,1e3);this.onZoneUpdate=()=>{clearTimeout(e),t()}}),this.onZoneUpdate=void 0}get manualTemperature(){return this.manualDraft??this.target??this.zone.target??this.zone.levels.t2}openManual(){this.manualDraft=void 0,this.duration=this.zone.until?"adjust":"hold",this.open("manual")}async go(t){this.error="",this.page=t,await this.updateComplete,!(!this.modal||!this.page)&&(this.modal.open||this.modal.showModal(),this.modal.scrollTop=0,this.modal.querySelector("strong")?.focus({preventScroll:!0}))}close(){this.modal?.close(),this.page=null,this.error=""}async send(t,e){if(this.busy)return;let i=this.page;this.error="",this.busy=!0;try{await this.ha.callService("crono_thermostat",t,{climate:this.zone.crono_source,...e}),i&&this.page===i&&this.close()}catch(s){this.error=this.t("Operazione non riuscita. ","Operation failed. ")+(s.message||"")}finally{this.busy=!1}}dialog(t){let e={overview:this.t("Oggi","Today")+" \xB7 "+this.days[this.today.day],week:this.modeName("program"),day:this.days[this.day],copy:this.t("Copia in","Copy to"),levels:this.t("Temperature","Temperatures"),modes:this.t("Modalit\xE0","Mode"),manual:this.modeName("manual"),preview:this.t("Anteprima","Preview")},s={levels:"overview",week:"overview",day:"week",copy:"day",manual:"modes"}[t];return o`<div class="head">
        ${s?o`<button class="round" aria-label=${this.t("Indietro","Back")} @click=${()=>this.go(s)}>${d("back")}</button>`:h}
        <strong tabindex="-1" id="dialog-title"
          >${e[t]}<small>${this.zone.zone}</small></strong
        >
        <button
          class="round close"
          aria-label=${this.t("Chiudi","Close")}
          @click=${this.close}
        >
          ${d("close")}
        </button>
      </div>
      ${this.error?o`<div role="alert" class="error">${this.error}</div>`:h}
      ${this.body(t)}`}save(t,e=this.t("Salva","Save"),i=!1){return o`<div class="foot">
      <button @click=${this.close}>${this.t("Annulla","Cancel")}</button>
      <button class="solid" ?disabled=${i||this.busy} @click=${t}>
        ${e}
      </button>
    </div>`}body(t){switch(t){case"overview":return this.renderOverview();case"preview":return this.renderPreview();case"modes":return this.renderModes();case"manual":return this.renderManual();case"levels":return this.renderLevels();case"week":return this.renderWeek();case"day":return this.renderDay();case"copy":return this.renderCopy()}}renderOverview(){let{control:t,mode:e,target:i}=this.zone,s=this.today.day;return o`<div class="inside">
        <div class="rail">
          ${V(this.draft[s],s,this.today,a=>this.temp(a))}
        </div>
        <div class="slots">
          ${k(this.draft[s]).map(a=>o`<div
                class="readline ${a.start<=this.today.time&&this.today.time<a.end?"active":""}"
              >
                <span class="time">${a.start} – ${a.end}</span
                >${this.tag(a.preset)}<span>${this.temp(a.preset)}</span>
              </div>`)}
        </div>
        ${t&&e!=="program"?o`<p class="modenote">
                ${this.modeName(e)}${i==null?"":" \xB7 "+this.deg(i)+" \xB0C"}
                · ${this.durationLabel()}
              </p>`:h}
      </div>
      <div class="foot">
        <button @click=${()=>this.open("week")}>
          ${d("cal")}${this.modeName("program")}
        </button>
        <button @click=${()=>this.open("levels")}>
          ${d("tune")}${this.t("Temperature","Temperatures")}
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
                ${this.t("Vai alle impostazioni","Go to settings")}${d("right")}
              </button>
            </div>`:h}`}renderModes(){let{preset:t,levels:e,mode:i}=this.zone,s=e[t==="off"?"t2":t],a=i==="program"?this.target??s:s,n={program:t==="off"?this.t("Off programmato","Scheduled off"):t.toUpperCase()+" \xB7 "+this.temp(t),manual:i==="manual"?this.t("Modifica temperatura e durata","Change temperature and duration"):this.deg(a)+this.t(" \xB0C per 1 ora"," \xB0C for 1 hour"),away:this.deg(this.levels.away)+this.t(" \xB0C fino al rientro"," \xB0C until return"),off:this.t("Riscaldamento spento fino alla riattivazione","Heating off until resumed")},c=l=>l!=="manual"?this.send("set_mode",{mode:l}):i==="manual"?this.openManual():this.adjustTarget(a);return o`<div class="inside">
      ${Object.keys(F).map(l=>o`<button
            class="line modepick"
            aria-pressed=${this.zone.mode===l}
            ?disabled=${this.busy}
            @click=${()=>c(l)}
          >
            ${d(F[l])}
            <span>${this.modeName(l)}<small>${n[l]}</small></span>
            ${this.zone.mode===l?d("check"):d("right")}
          </button>`)}
    </div>`}renderManual(){let t=this.zone.duration==="auto"&&this.manualTemperature!==this.zone.target?Date.now()+36e5:this.zone.until,e=[["adjust",this.durationLabel(t)],["next",this.t("Fino alla prossima fascia","Until next change")],["1",this.t("1 ora","1 hour")],["2",this.t("2 ore","2 hours")],["4",this.t("4 ore","4 hours")],["hold",this.t("Fino alla riattivazione","Until resumed")]];return o`<div class="inside">
        ${this.stepper(this.manualTemperature,i=>{this.manualDraft=i,this.requestUpdate()})}
        ${e.filter(([i])=>i!=="adjust"||this.zone.mode==="manual"&&this.zone.until).filter(([i])=>i!=="next"||this.hasChanges()).map(([i,s])=>o`<button
                class="line opt"
                aria-pressed=${this.duration===i}
                @click=${()=>{this.duration=i,this.requestUpdate()}}
              >
                <span>${s}</span
                >${this.duration===i?d("check"):h}
              </button>`)}
      </div>
      ${this.save(()=>this.send("set_mode",{mode:"manual",temperature:this.manualTemperature,duration:this.duration}),this.t("Applica","Apply"))}`}renderLevels(){return o`<div class="inside">
        ${["t1","t2","t3","away"].map(t=>o`<div class="pref">
              ${t==="away"?o`<span class="tag">${d("away")}${this.name(t)}</span>`:this.tag(t)}
              ${this.stepper(this.levels[t],e=>{this.levels[t]=e,this.requestUpdate()})}
            </div>`)}
      </div>
      ${this.save(()=>this.send("set_program",{levels:this.levels}))}`}renderWeek(){let t=this.today.day;return o`<div class="inside">
        <div class="weektime" style=${"--hour:"+this.today.percent+"%"}>
          ${Z(this.today)}
        </div>
        ${this.draft.map((e,i)=>o`<button
              class="line"
              aria-label=${this.days[i]}
              @click=${()=>{this.day=i,this.go("day")}}
            >
              <span class="day ${i===t?"today":""}"
                >${this.days[i].slice(0,3)}</span
              >${V(e,i,this.today,s=>this.temp(s),!1)}${d("right")}
            </button>`)}
        <div class="key">${Mt.map(e=>this.tag(e,!1))}</div>
      </div>
      ${this.save(()=>this.send("set_program",{week:this.draft}))}`}renderDay(){let t=this.draft[this.day];return o`<div class="inside">
        <div class="rail">
          ${V(t,this.day,this.today,e=>this.temp(e))}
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
                  ${d("close")}
                </button>
              </div>`)}
        </div>
        <button
          class="line action"
          ?disabled=${Object.keys(t).length===48}
          @click=${()=>this.addBlock(t)}
        >
          ${d("add")}${this.t("Aggiungi fascia","Add period")}
        </button>
        <button
          class="line action"
          @click=${()=>{this.draft[this.day]={...this.draft[(this.day+6)%7]},this.requestUpdate()}}
        >
          ${d("copy")}${this.t("Copia dal giorno prima","Copy previous day")}
        </button>
      </div>
      <div class="foot">
        <button
          @click=${()=>{this.selected.clear(),this.go("copy")}}
        >
          ${d("copy")}${this.t("Copia in\u2026","Copy to\u2026")}
        </button>
        <button class="solid" @click=${()=>this.go("week")}>
          ${this.t("Fine","Done")}
        </button>
      </div>`}renderCopy(){let t=this.draft[this.day];return o`<div class="inside checks">
        ${this.days.map((e,i)=>i===this.day?h:o`<label class="line"
                ><input
                  type="checkbox"
                  .checked=${this.selected.has(i)}
                  @change=${()=>{this.selected.has(i)?this.selected.delete(i):this.selected.add(i),this.requestUpdate()}}
                />${e}</label
              >`)}
      </div>
      <div class="foot">
        <button @click=${()=>this.go("day")}>
          ${this.t("Annulla","Cancel")}
        </button>
        <button
          class="solid"
          ?disabled=${this.selected.size===0}
          @click=${()=>{for(let e of this.selected)this.draft[e]={...t};this.go("week")}}
        >
          ${this.t("Copia","Copy")}
        </button>
      </div>`}addBlock(t){let e=k(t).sort((s,a)=>a.size-s.size)[0],i=z[z.indexOf(e.start)+Math.floor(e.size/2)];t[i]=e.preset==="t2"?"t3":"t2",this.requestUpdate()}};if(!customElements.get(D)){customElements.define(D+"-editor",W),customElements.define(D,dt);let r=window;(r.customCards??=[]).push({type:D,name:"Crono Thermostat",description:"Weekly climate schedule \xB7 Cronotermostato settimanale",preview:!0})}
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

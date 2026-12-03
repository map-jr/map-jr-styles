import{tt as e}from"./map-jr-gl-map-B54UGYAw.js";var t=6371008.8,n=180/Math.PI;function r({projection:r,glsl:i,definition:a}){let o=(i,a)=>{let o=r.forward([i*n,e(a*n,-90+1e-7,90-1e-7)]);return[o[0]/t,o[1]/t]},s=(e,i)=>{let a;try{a=r.inverse([e*t,i*t])}catch{return null}if(!a||!(Math.abs(a[0])<=180)||!(Math.abs(a[1])<=90))return null;let s=a[0]/n,c=a[1]/n,[l,u]=o(s,c);return Math.hypot(l-e,u-i)<=1e-6?[s,c]:null},[c,l]=o(0,0),u=(e,t,n)=>s(c+(e-c)*n,l+(t-l)*n);return{f:o,d:a,i(e,t){let n=s(e,t);if(!n){let r=0,i=1;for(let n=0;n<30;n++){let n=(r+i)/2;u(e,t,n)?r=n:i=n}n=u(e,t,r)??[0,0]}return n},pre:`vec2 mjProject(float lng, float lat) {
`+i+`
}
`,glsl:`return mjProject(degrees(l), degrees(p)) / `+t+`;`}}export{r as t};
//# sourceMappingURL=map-jr-gl-flat-of-Def1txEH.js.map
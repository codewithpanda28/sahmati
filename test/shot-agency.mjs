import { startServer, launch } from './cdp.mjs';
const { server, url } = await startServer();
const b = await launch();
const p = await b.newPage();
await p.goto(url + '/agency.html');
await p.eval(`localStorage.setItem('sahmati_agency_v1', JSON.stringify({ agency: { name: 'ThinkAIQ LLP', email: 'hello@thinkaiq.in', phone: '+91 90000 00000' }, clients: [
 { id:'a1', business:{name:'Alpha Dental',website:'https://alphadental.in',email:'hi@alphadental.in'}, grievance:{name:'Dr A',email:'privacy@alphadental.in'}, data:{categories:['name','phone','email'],other:''}, purposes:{service:true,payments:true,analytics:true,marketing:true,functional:true,legal:true}, processors:[], retention:{period:'24 months',basis:''}, crossBorder:{transfers:false}, children:{dataOfChildren:false}, options:{lang:'en',theme:'light',position:'bottom',noticeUrl:'/privacy',widgetVersion:1,expiryDays:180,logUrl:''}, attest:{widgetInstalled:true,consentLog:true,breachProcess:true,noticePublished:true} },
 { id:'b1', business:{name:'Beta Coaching',website:'https://betacoaching.in',email:'hi@beta.in'}, grievance:{name:'',email:''}, data:{categories:['name'],other:''}, purposes:{service:true}, processors:[], retention:{period:'12 months',basis:''}, crossBorder:{}, children:{}, options:{noticeUrl:'/privacy',widgetVersion:1}, attest:{} }], activeId:'a1' }))`);
await p.eval("location.reload()");
await b.sleep(900);
await p.screenshot('/home/Akash/Desktop/Apps-Ebook/.research/shot-agency.png');
console.log('errors', p.errors);
await b.close(); server.close();

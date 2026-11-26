export type LocationItem = { id:string; name:string; address:string; description:string; status:'Active'|'Upcoming'|'Completed'; raised:number; goal:number; image:string; imageAlt:string };
export const locations: LocationItem[] = [
  {id:'central-station',name:'Central Bus Station',address:'Jerusalem, Israel',description:'Bringing accessible filtered drinking water to travelers on the move.',status:'Active',raised:7400,goal:12000,image:'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=1400&q=85',imageAlt:'Public transportation station'},
  {id:'city-center',name:'City Center',address:'Jerusalem, Israel',description:'A convenient source of clean water in a busy urban area.',status:'Upcoming',raised:3600,goal:10000,image:'https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=1400&q=85',imageAlt:'City streets'},
  {id:'community-stop',name:'Community Transit Stop',address:'Jerusalem, Israel',description:'Helping commuters and families stay refreshed throughout the day.',status:'Upcoming',raised:1850,goal:8000,image:'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1400&q=85',imageAlt:'Community outdoor space'}
];
export const money = (amount:number) => new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(amount);

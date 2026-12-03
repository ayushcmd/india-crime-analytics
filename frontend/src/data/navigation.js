export const navigation = [
 ['home','Official overview','आधिकारिक अवलोकन','⌂'],['official-map','Published geography','प्रकाशित भूगोल','◉'],['experimental','Experimental overview','प्रायोगिक अवलोकन','◇'],['heatmap','States & UTs','राज्य और केंद्र शासित प्रदेश','◉'],
 ['trends','Trends','रुझान','↗'],['reportcard','Indicators','संकेतक','◎'],
 ['comparator','Compare','तुलना','⇄'],['calendar','Annual counts','वार्षिक आँकड़े','▦'],
 ['correlation','Literacy','साक्षरता','∿'],['categories','Categories','श्रेणियाँ','◈'],
 ['cyber','Cybercrime','साइबर अपराध','⌘'],['research','Research lab','शोध केंद्र','◇'],
 ['news','Official sources','आधिकारिक स्रोत','⊗'],['records','Data explorer','डेटा खोज','⊞']
].map(([id,en,hi,icon])=>({id,en,hi,icon}))
export function parseView(search) {
 const value=new URLSearchParams(search).get('view')
 return navigation.some(n=>n.id===value)?value:'home'
}
export function viewSearch(search,view) {
 const p=new URLSearchParams(search);p.set('view',navigation.some(n=>n.id===view)?view:'home');return p.toString()
}

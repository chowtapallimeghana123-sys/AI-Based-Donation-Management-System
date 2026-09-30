import {
  useEffect,
  useState
} from "react";

import {
  useNavigate
} from "react-router-dom";

import axios from "axios";

import {
  useTranslation
} from "react-i18next";


import {
  LayoutDashboard,
  Users,
  Building2,
  Truck,
  Package,
  Clock,
  CheckCircle,
  LogOut,
  BarChart3,
  RefreshCw,
  Download
} from "lucide-react";


import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend
} from "recharts";




export default function AdminDashboard(){


const navigate = useNavigate();


const { t } = useTranslation();



const admin = JSON.parse(
  localStorage.getItem("admin")
);



const [activePage,setActivePage] =
useState("dashboard");





const [stats,setStats]=useState({

total_donors:0,

total_ngos:0,

total_agents:0,

total_donations:0,

pending:0,

completed:0,

today:0,

weekly:0,

monthly:0

});





const [donors,setDonors]=useState([]);

const [ngos,setNgos]=useState([]);

const [agents,setAgents]=useState([]);

const [donations,setDonations]=useState([]);



const [loading,setLoading]=useState(true);





const [searchDonor,setSearchDonor]=useState("");

const [searchNgo,setSearchNgo]=useState("");

const [searchAgent,setSearchAgent]=useState("");

const [searchDonation,setSearchDonation]=useState("");

const [statusFilter,setStatusFilter]=
useState("All");






// ===============================
// API FUNCTIONS
// ===============================



const fetchDashboard=async()=>{

try{

const res =
await axios.get(
"http://127.0.0.1:8000/admin/dashboard"
);


setStats(res.data);


}

catch(err){

console.log(err);

}

};






const fetchDonors=async()=>{

try{

const res =
await axios.get(
"http://127.0.0.1:8000/admin/donors"
);


setDonors(res.data);


}

catch(err){

console.log(err);

}

};







const fetchNgos=async()=>{

try{

const res =
await axios.get(
"http://127.0.0.1:8000/admin/ngos"
);


setNgos(res.data);


}

catch(err){

console.log(err);

}

};







const fetchAgents=async()=>{

try{

const res =
await axios.get(
"http://127.0.0.1:8000/admin/agents"
);


setAgents(res.data);


}

catch(err){

console.log(err);

}

};







const fetchDonations=async()=>{

try{

const res =
await axios.get(
"http://127.0.0.1:8000/admin/donations"
);


setDonations(res.data);


}

catch(err){

console.log(err);

}

};







// ===============================
// LOAD ALL DATA
// ===============================



const loadAll=async()=>{


setLoading(true);



await Promise.all([

fetchDashboard(),

fetchDonors(),

fetchNgos(),

fetchAgents(),

fetchDonations()

]);



setLoading(false);


};







useEffect(()=>{


if(!admin){

navigate("/admin-login");

return;

}



loadAll();



},[]);







// ===============================
// REFRESH
// ===============================


const refreshDashboard=()=>{


loadAll();


};







// ===============================
// LOGOUT
// ===============================


const logout=()=>{


localStorage.removeItem(
"admin"
);



navigate("/admin-login");


};








// ===============================
// FILTER DATA
// ===============================



const filteredDonors =

donors.filter((d)=>

d.full_name
?.toLowerCase()
.includes(
searchDonor.toLowerCase()
)

);






const filteredNgos =

ngos.filter((n)=>

n.ngo_name
?.toLowerCase()
.includes(
searchNgo.toLowerCase()
)

);






const filteredAgents =

agents.filter((a)=>

a.full_name
?.toLowerCase()
.includes(
searchAgent.toLowerCase()
)

);






const filteredDonations =

donations.filter((d)=>{


const itemMatch =

d.item_name
?.toLowerCase()
.includes(
searchDonation.toLowerCase()
);




const statusMatch =


statusFilter==="All"

?

true

:

d.status===statusFilter;




return itemMatch && statusMatch;



});





// ===============================
// CSV EXPORT
// ===============================



const exportCSV=()=>{


const rows=[


[
"ID",
"Item",
"Quantity",
"Condition",
"Status"
],



...donations.map(d=>[


d.id,

d.item_name,

d.quantity,

d.condition,

d.status


])


];



const csv =

rows.map(r=>r.join(","))
.join("\n");



const blob =

new Blob(

[csv],

{
type:"text/csv"
}

);



const url =

URL.createObjectURL(blob);



const a =

document.createElement("a");



a.href=url;


a.download="donations.csv";


a.click();


};
// ===============================
// CHART DATA
// ===============================


const analyticsData=[


{
name:t("today"),
donations:stats.today
},


{
name:t("week"),
donations:stats.weekly
},


{
name:t("month"),
donations:stats.monthly
}


];





const pieData=[


{
name:t("completed"),
value:stats.completed
},


{
name:t("pending"),
value:stats.pending
}


];




const COLORS=[

"#16a34a",

"#ef4444"

];






// ===============================
// LOADING
// ===============================


if(loading){


return(


<div className="min-h-screen flex items-center justify-center">


<div className="text-center">


<RefreshCw

size={60}

className="animate-spin mx-auto text-blue-600"

/>



<h2 className="text-2xl font-bold mt-5">


{t("loadingDashboard")}


</h2>


</div>


</div>


);


}







// ===============================
// DASHBOARD OVERVIEW
// ===============================


const DashboardOverview=()=>{


return(


<div>



<div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 p-8">



<Card

title={t("totalDonors")}

value={stats.total_donors}

icon={<Users size={45}/>}

/>



<Card

title={t("totalNGOs")}

value={stats.total_ngos}

icon={<Building2 size={45}/>}

/>




<Card

title={t("deliveryAgents")}

value={stats.total_agents}

icon={<Truck size={45}/>}

/>





<Card

title={t("totalDonations")}

value={stats.total_donations}

icon={<Package size={45}/>}

/>





<Card

title={t("pending")}

value={stats.pending}

icon={<Clock size={45}/>}

/>





<Card

title={t("completed")}

value={stats.completed}

icon={<CheckCircle size={45}/>}

/>




</div>









<div className="px-8">


<div className="bg-white rounded-xl shadow p-6">


<h2 className="text-2xl font-bold mb-6">


{t("donationAnalytics")}


</h2>





<div className="grid md:grid-cols-3 gap-6">



<SummaryCard

title={t("todaysDonations")}

value={stats.today}

/>





<SummaryCard

title={t("weeklyDonations")}

value={stats.weekly}

/>





<SummaryCard

title={t("monthlyDonations")}

value={stats.monthly}

/>




</div>



</div>


</div>



</div>


);


};








// ===============================
// ANALYTICS SECTION
// ===============================



const AnalyticsSection=()=>{


return(


<div className="grid lg:grid-cols-2 gap-8 p-8">





<div className="bg-white rounded-xl shadow p-6">



<h2 className="text-xl font-bold mb-5">


{t("donationOverview")}


</h2>





<ResponsiveContainer

width="100%"

height={300}

>


<BarChart data={analyticsData}>


<CartesianGrid strokeDasharray="3 3"/>



<XAxis dataKey="name"/>


<YAxis/>


<Tooltip/>


<Legend/>




<Bar

dataKey="donations"

fill="#2563eb"

/>



</BarChart>


</ResponsiveContainer>



</div>








<div className="bg-white rounded-xl shadow p-6">


<h2 className="text-xl font-bold mb-5">


{t("donationGrowth")}


</h2>






<ResponsiveContainer

width="100%"

height={300}

>


<LineChart data={analyticsData}>


<CartesianGrid strokeDasharray="3 3"/>



<XAxis dataKey="name"/>


<YAxis/>


<Tooltip/>


<Legend/>




<Line


type="monotone"


dataKey="donations"


stroke="#16a34a"


strokeWidth={3}


/>



</LineChart>


</ResponsiveContainer>



</div>








<div className="bg-white rounded-xl shadow p-6 lg:col-span-2">


<h2 className="text-xl font-bold mb-5">


{t("donationStatus")}


</h2>






<ResponsiveContainer

width="100%"

height={350}

>



<PieChart>


<Pie


data={pieData}


dataKey="value"


outerRadius={120}


label



>



{

pieData.map((item,index)=>(


<Cell

key={index}

fill={COLORS[index]}

/>



))


}



</Pie>




<Tooltip/>


<Legend/>




</PieChart>



</ResponsiveContainer>



</div>





</div>


);


};
 // ===============================
 // DONORS SECTION
 // ===============================


const DonorsSection=()=>{


return(


<TableBox title={t("registeredDonors")}>


<input


className="border p-2 rounded mb-4"


placeholder={t("searchDonor")}


value={searchDonor}



onChange={(e)=>

setSearchDonor(e.target.value)

}


/>





<table className="w-full border">


<thead>


<tr className="bg-blue-100">



<th className="border p-3">

{t("id")}

</th>




<th className="border p-3">

{t("name")}

</th>




<th className="border p-3">

{t("email")}

</th>




<th className="border p-3">

{t("phone")}

</th>




<th className="border p-3">

{t("address")}

</th>



</tr>


</thead>






<tbody>


{

filteredDonors.map(d=>(


<tr key={d.id}>


<td className="border p-3">

{d.id}

</td>



<td className="border p-3">

{d.full_name}

</td>



<td className="border p-3">

{d.email}

</td>



<td className="border p-3">

{d.phone}

</td>



<td className="border p-3">

{d.address}

</td>



</tr>



))


}



</tbody>


</table>



</TableBox>



);


};











// ===============================
// NGO SECTION
// ===============================


const NGOSection=()=>{


return(


<TableBox title={t("registeredNGOs")}>


<input


className="border p-2 rounded mb-4"


placeholder={t("searchNGO")}



value={searchNgo}



onChange={(e)=>

setSearchNgo(e.target.value)

}



/>







<table className="w-full border">



<thead>


<tr className="bg-green-100">



<th className="border p-3">

{t("id")}

</th>



<th className="border p-3">

{t("ngo")}

</th>



<th className="border p-3">

{t("email")}

</th>



<th className="border p-3">

{t("phone")}

</th>



<th className="border p-3">

{t("address")}

</th>



</tr>


</thead>





<tbody>


{


filteredNgos.map(n=>(


<tr key={n.id}>


<td className="border p-3">

{n.id}

</td>



<td className="border p-3">

{n.ngo_name}

</td>



<td className="border p-3">

{n.email}

</td>



<td className="border p-3">

{n.phone}

</td>



<td className="border p-3">

{n.address}

</td>



</tr>


))


}




</tbody>


</table>



</TableBox>


);


};











// ===============================
// AGENTS SECTION
// ===============================


const AgentsSection=()=>{


return(


<TableBox title={t("deliveryAgents")}>


<input


className="border p-2 rounded mb-4"


placeholder={t("searchAgent")}



value={searchAgent}



onChange={(e)=>

setSearchAgent(e.target.value)

}


/>







<table className="w-full border">


<thead>


<tr className="bg-orange-100">



<th className="border p-3">

{t("id")}

</th>



<th className="border p-3">

{t("name")}

</th>



<th className="border p-3">

{t("email")}

</th>



<th className="border p-3">

{t("phone")}

</th>



<th className="border p-3">

{t("vehicle")}

</th>



</tr>


</thead>







<tbody>


{


filteredAgents.map(a=>(


<tr key={a.id}>


<td className="border p-3">

{a.id}

</td>



<td className="border p-3">

{a.full_name}

</td>



<td className="border p-3">

{a.email}

</td>



<td className="border p-3">

{a.phone}

</td>



<td className="border p-3">

{a.vehicle_number}

</td>



</tr>


))


}




</tbody>


</table>



</TableBox>


);


};












// ===============================
// DONATIONS SECTION
// ===============================


const DonationsSection=()=>{


return(


<TableBox title={t("donations")}>


<div className="flex gap-4 mb-5">


<input


className="border p-2 rounded"



placeholder={t("searchItem")}



value={searchDonation}



onChange={(e)=>

setSearchDonation(e.target.value)

}



/>






<select


className="border p-2 rounded"



value={statusFilter}



onChange={(e)=>

setStatusFilter(e.target.value)

}



>


<option value="All">

{t("all")}

</option>


<option value="Submitted">

{t("submitted")}

</option>


<option value="Matched">

{t("matched")}

</option>


<option value="Accepted">

{t("accepted")}

</option>


<option value="Collected">

{t("collected")}

</option>


<option value="Delivered">

{t("delivered")}

</option>


<option value="Acknowledged">

{t("acknowledged")}

</option>



</select>



</div>







<table className="w-full border">



<thead>



<tr className="bg-purple-100">



<th className="border p-3">

{t("id")}

</th>



<th className="border p-3">

{t("item")}

</th>



<th className="border p-3">

{t("quantity")}

</th>



<th className="border p-3">

{t("condition")}

</th>



<th className="border p-3">

{t("status")}

</th>



</tr>



</thead>






<tbody>


{


filteredDonations.map(d=>(


<tr key={d.id}>


<td className="border p-3">

{d.id}

</td>



<td className="border p-3">

{d.item_name}

</td>



<td className="border p-3">

{d.quantity}

</td>



<td className="border p-3">

{d.condition}

</td>



<td className="border p-3">

{d.status}

</td>



</tr>



))


}




</tbody>


</table>



</TableBox>



);


};

// ===============================
// SMALL COMPONENTS
// ===============================


function Card({
  title,
  value,
  icon
}){


return(


<div className="bg-white rounded-xl shadow p-6">


<div className="flex justify-between items-center">



<div>


<p className="text-gray-500">

{title}

</p>



<h2 className="text-4xl font-bold mt-2">

{value}

</h2>



</div>



<div className="text-blue-600">

{icon}

</div>



</div>


</div>


);


}







function SummaryCard({

title,

value

}){


return(


<div className="bg-gray-50 rounded-xl p-6">



<p className="font-semibold text-gray-600">

{title}

</p>




<h2 className="text-5xl font-bold mt-3">

{value}

</h2>



</div>


);


}









function TableBox({

children,

title

}){


return(


<div className="p-8">


<div className="bg-white shadow rounded-xl p-6">



<h2 className="text-2xl font-bold mb-5">

{title}

</h2>




{children}



</div>


</div>


);


}









function MenuButton({

icon,

name,

click

}){


return(


<button


onClick={click}


className="
w-full
hover:bg-slate-700
p-3
rounded-lg
flex
items-center
gap-3
"


>


{icon}


{name}



</button>



);


}









// ===============================
// FINAL RETURN
// ===============================



return(


<div className="min-h-screen flex bg-gray-100">







{/* SIDEBAR */}



<div className="w-72 bg-slate-900 text-white p-6">



<h1 className="text-3xl font-bold">


{t("adminPanel")}


</h1>





<p className="text-gray-400 mt-2">


{t("aiDonationSystem")}


</p>








<div className="mt-8 space-y-3">





<MenuButton

icon={<LayoutDashboard/>}

name={t("dashboard")}

click={()=>setActivePage("dashboard")}

/>






<MenuButton

icon={<Users/>}

name={t("donors")}

click={()=>setActivePage("donors")}

/>







<MenuButton

icon={<Building2/>}

name={t("ngos")}

click={()=>setActivePage("ngos")}

/>







<MenuButton

icon={<Truck/>}

name={t("deliveryAgents")}

click={()=>setActivePage("agents")}

/>







<MenuButton

icon={<Package/>}

name={t("donations")}

click={()=>setActivePage("donations")}

/>







<MenuButton

icon={<BarChart3/>}

name={t("analytics")}

click={()=>setActivePage("analytics")}

/>






</div>









<button


onClick={logout}


className="
absolute
bottom-8
bg-red-600
px-5
py-3
rounded-lg
flex
gap-2
"


>



<LogOut/>


{t("logout")}



</button>






</div>











{/* MAIN CONTENT */}





<div className="flex-1">






<div className="bg-white shadow p-6 flex justify-between">






<div>


<h1 className="text-3xl font-bold">


{t("dashboardOverview")}


</h1>





<p>


{t("welcome")}


{" "}


<b>

{admin?.username}

</b>



</p>



</div>







<div className="flex gap-4">





<button


onClick={refreshDashboard}


className="
bg-blue-600
text-white
px-5
py-3
rounded-lg
flex
gap-2
"


>



<RefreshCw/>


{t("refresh")}



</button>








<button


onClick={exportCSV}


className="
bg-green-600
text-white
px-5
py-3
rounded-lg
flex
gap-2
"


>



<Download/>


{t("exportCSV")}



</button>





</div>






</div>









{

activePage==="dashboard"

&&

<DashboardOverview/>

}








{

activePage==="donors"

&&

<DonorsSection/>

}








{

activePage==="ngos"

&&

<NGOSection/>

}








{

activePage==="agents"

&&

<AgentsSection/>

}








{

activePage==="donations"

&&

<DonationsSection/>

}








{

activePage==="analytics"

&&

<AnalyticsSection/>

}






</div>






</div>


);


}
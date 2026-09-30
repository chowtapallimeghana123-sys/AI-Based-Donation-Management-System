import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import {
  Package,
  Bell,
  CheckCircle,
  Clock
} from "lucide-react";


export default function DashboardStats() {


  const { t } = useTranslation();


  const ngo = JSON.parse(
    localStorage.getItem("ngo")
  );


  const [stats, setStats] = useState(null);



  useEffect(() => {


    if (ngo) {

      fetchStats();

    }


  }, []);




  const fetchStats = async () => {


    try {


      const response = await fetch(

        `http://127.0.0.1:8000/dashboard/stats/${ngo.ngo_id}`

      );


      const data =
        await response.json();


      setStats(data);


    }


    catch(error) {


      console.log(error);


    }


  };





  if(!stats){


    return (

      <p>

        {t("loadingDashboard")}

      </p>

    );

  }





  return (


    <div className="
      grid
      md:grid-cols-4
      gap-5
      mb-8
    ">





      {/* TOTAL DEMANDS */}


      <div className="
        bg-white
        rounded-xl
        shadow
        p-6
      ">


        <Package
          className="text-blue-600 mb-3"
          size={32}
        />


        <h3 className="text-gray-500">

          {t("totalDemands")}

        </h3>



        <p className="
          text-3xl
          font-bold
          mt-2
        ">

          {stats.total_demands}

        </p>


      </div>







      {/* NOTIFICATIONS */}



      <div className="
        bg-white
        rounded-xl
        shadow
        p-6
      ">


        <Bell
          className="text-yellow-500 mb-3"
          size={32}
        />


        <h3 className="text-gray-500">

          {t("notifications")}

        </h3>



        <p className="
          text-3xl
          font-bold
          mt-2
        ">

          {stats.unread_notifications}

        </p>


      </div>








      {/* ACCEPTED */}



      <div className="
        bg-white
        rounded-xl
        shadow
        p-6
      ">


        <CheckCircle

          className="text-green-600 mb-3"

          size={32}

        />



        <h3 className="text-gray-500">

          {t("accepted")}

        </h3>



        <p className="
          text-3xl
          font-bold
          mt-2
        ">

          {stats.accepted_donations}

        </p>



      </div>








      {/* PENDING */}




      <div className="
        bg-white
        rounded-xl
        shadow
        p-6
      ">



        <Clock

          className="text-orange-500 mb-3"

          size={32}

        />



        <h3 className="text-gray-500">

          {t("pending")}

        </h3>



        <p className="
          text-3xl
          font-bold
          mt-2
        ">

          {stats.pending_donations}

        </p>



      </div>





    </div>


  );


}
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

import DashboardStats from "../components/DashboardStats";
import DemandForm from "../components/DemandForm";
import DemandList from "../components/DemandList";
import IncomingDonations from "../components/IncomingDonations";


export default function NGODashboard() {


  const navigate = useNavigate();

  const { t } = useTranslation();



  const [refresh, setRefresh] = useState(false);



  const ngo = JSON.parse(
    localStorage.getItem("ngo")
  );




  const reloadDemands = () => {

    setRefresh(prev => !prev);

  };





  const logout = () => {


    localStorage.removeItem(
      "ngo"
    );


    navigate("/ngo-auth");


  };






  return (


    <div className="min-h-screen bg-gray-100">





      {/* HEADER */}


      <div className="
        bg-green-700
        text-white
        p-6
        flex
        justify-between
        items-center
      ">




        <div>



          <h1 className="
            text-3xl
            font-bold
          ">


            {t("ngoDashboard")}


          </h1>





          <p className="
            mt-2
            text-green-100
          ">


            {t("ngoSubtitle")}


          </p>



        </div>







        <button

          onClick={logout}

          className="
            bg-white
            text-green-700
            px-5
            py-2
            rounded-lg
            font-semibold
            hover:bg-gray-100
          "

        >


          {t("logout")}


        </button>



      </div>









      <div className="
        max-w-7xl
        mx-auto
        p-8
      ">






        {/* NGO PROFILE */}



        <div className="
          bg-white
          shadow
          rounded-xl
          p-6
          mb-8
        ">



          <h2 className="
            text-2xl
            font-bold
            text-green-700
          ">



            {t("welcome")},

            {" "}

            {ngo?.ngo_name || t("ngo")}



          </h2>







          <p className="
            text-gray-600
            mt-2
          ">



            <b>
              {t("email")}:
            </b>


            {" "}


            {ngo?.email || t("notAvailable")}



          </p>





        </div>









        {/* STATISTICS */}


        <DashboardStats />









        {/* ADD DEMAND */}





        <div className="
          bg-white
          rounded-xl
          shadow
          p-6
          mb-8
        ">





          <h2 className="
            text-2xl
            font-bold
            mb-5
          ">



            {t("addDonationDemand")}



          </h2>





          <DemandForm

            onDemandAdded={reloadDemands}

          />




        </div>









        {/* DEMAND LIST */}






        <div className="
          bg-white
          rounded-xl
          shadow
          p-6
          mb-8
        ">





          <h2 className="
            text-2xl
            font-bold
            mb-5
          ">




            {t("yourDemands")}




          </h2>







          <DemandList

            refresh={refresh}

          />






        </div>









        {/* INCOMING DONATIONS */}



        <IncomingDonations />







      </div>





    </div>


  );


}
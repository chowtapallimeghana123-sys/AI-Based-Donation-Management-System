import { useEffect, useState } from "react";
import axios from "axios";
import { useTranslation } from "react-i18next";


export default function DeliveryAgentDashboard() {


  const { t } = useTranslation();



  const agent = JSON.parse(
    localStorage.getItem("agent")
  );




  const [donations, setDonations] = useState([]);

  const [loading, setLoading] = useState(true);



  const [agentLatitude, setAgentLatitude] = useState(null);

  const [agentLongitude, setAgentLongitude] = useState(null);








  // ================================
  // STATUS TRANSLATION MAP
  // ================================


  const statusMap = {


    "Submitted":
      "submitted",


    "Matched":
      "matched",


    "Packaging Notified":
      "packagingNotified",


    "Pickup Scheduled":
      "pickupScheduled",


    "Collected":
      "collected",


    "Delivered":
      "delivered",


    "Acknowledged":
      "acknowledged"


  };









  // ======================================
  // LIVE LOCATION + AUTO REFRESH
  // ======================================


  useEffect(()=>{


    if(!agent?.agent_id)
      return;





    const watchId =

      navigator.geolocation.watchPosition(


        async(position)=>{


          const latitude =
            position.coords.latitude;


          const longitude =
            position.coords.longitude;




          setAgentLatitude(latitude);

          setAgentLongitude(longitude);







          try{


            await axios.put(


              `http://127.0.0.1:8000/agent/${agent.agent_id}/location`,


              null,


              {

                params:{

                  latitude,

                  longitude

                }

              }


            );



          }


          catch(error){


            console.log(error);


          }



        },



        (error)=>{


          console.log(error);


        },


        {


          enableHighAccuracy:true,


          maximumAge:5000,


          timeout:10000


        }


      );







    fetchDonations();






    const interval =

      setInterval(()=>{


        fetchDonations();


      },10000);









    return()=>{


      navigator.geolocation.clearWatch(

        watchId

      );



      clearInterval(interval);


    };



  },[]);












  // ======================================
  // LOAD ASSIGNED DONATIONS
  // ======================================


  const fetchDonations = async()=>{


    try{


      const response =

        await axios.get(


          `http://127.0.0.1:8000/agent/${agent.agent_id}/donations`


        );




      setDonations(

        response.data

      );



    }


    catch(error){


      console.log(error);


    }


    finally{


      setLoading(false);


    }


  };













  // ======================================
  // DISTANCE CALCULATION
  // ======================================


  const calculateDistance = (

    lat1,

    lon1,

    lat2,

    lon2

  )=>{


    if(


      lat1 == null ||

      lon1 == null ||

      lat2 == null ||

      lon2 == null


    ){


      return null;


    }






    const R = 6371;




    const dLat =

      (lat2-lat1)

      *

      Math.PI

      /

      180;





    const dLon =

      (lon2-lon1)

      *

      Math.PI

      /

      180;








    const a =



      Math.sin(dLat/2)

      *

      Math.sin(dLat/2)



      +



      Math.cos(lat1*Math.PI/180)

      *

      Math.cos(lat2*Math.PI/180)

      *

      Math.sin(dLon/2)

      *

      Math.sin(dLon/2);









    const c =


      2 *

      Math.atan2(

        Math.sqrt(a),

        Math.sqrt(1-a)

      );







    return (

      R*c

    ).toFixed(2);



  };
    // ======================================
  // COLLECT DONATION
  // ======================================


  const collectDonation = async(id)=>{


    try{


      await axios.put(

        `http://127.0.0.1:8000/donation/${id}/collect`

      );



      alert(

        t("donationCollected")

      );



      fetchDonations();



    }


    catch(error){


      console.log(error);



      alert(

        t("unableCollect")

      );


    }


  };









  // ======================================
  // DELIVER DONATION
  // ======================================


  const deliverDonation = async(id)=>{


    try{


      await axios.put(

        `http://127.0.0.1:8000/donation/${id}/deliver`

      );



      alert(

        t("donationDelivered")

      );



      fetchDonations();



    }


    catch(error){


      console.log(error);



      alert(

        t("unableDeliver")

      );


    }


  };









  // ======================================
  // LOGOUT DELIVERY AGENT
  // ======================================


  const logoutAgent = ()=>{


    localStorage.removeItem(
      "agent"
    );


    window.location.href =
      "/agent-auth";


  };









  return (


    <div className="min-h-screen bg-gray-100">







      {/* HEADER */}


      <div

        className="
          bg-orange-600
          text-white
          p-6
          shadow
          flex
          justify-between
          items-center
        "

      >



        <div>


          <h1 className="text-3xl font-bold">


            {t("deliveryDashboard")}


          </h1>




          <p className="mt-2">


            {t("welcome")} {agent?.full_name}


          </p>



        </div>








        {/* LOGOUT BUTTON */}


        <button


          onClick={logoutAgent}


          className="
            bg-white
            text-orange-600
            px-5
            py-2
            rounded-lg
            font-semibold
            hover:bg-orange-100
          "


        >


          {t("logout")}


        </button>





      </div>













      <div


        className="
          max-w-6xl
          mx-auto
          p-8
        "


      >





      <h2


        className="
          text-2xl
          font-bold
          mb-6
        "


      >



        {t("assignedDonations")}



      </h2>












      {


      loading ?



      (


        <p>


          {t("loading")}


        </p>



      )



      :



      donations.length===0 ?



      (



        <div


          className="
            bg-white
            rounded-xl
            shadow
            p-6
          "


        >



          <h3


            className="
              text-lg
              font-semibold
            "


          >



            {t("noDonations")}



          </h3>



        </div>




      )



      :



      donations.map((donation)=>(



      <div


        key={donation.id}


        className="
          bg-white
          rounded-xl
          shadow
          p-6
          mb-6
        "


      >






        <h3


          className="
            text-2xl
            font-bold
            text-orange-700
          "


        >



          {donation.item_name}



        </h3>









        <div


          className="
            mt-4
            space-y-2
          "


        >







        <p>


          <b>

            {t("quantity")}:

          </b>


          {" "}


          {donation.quantity}



        </p>







        <p>


          <b>


            {t("condition")}:


          </b>



          {" "}


          {donation.condition}



        </p>









        <p>


          <b>


            {t("status")}:


          </b>



          {" "}



          {


            t(


              statusMap[donation.status]

              ||

              donation.status


            )


          }



        </p>









        <p>


          <b>


            {t("pickupDate")}:


          </b>



          {" "}



          {donation.pickup_date}



        </p>









        <p>


          <b>


            {t("pickupTime")}:


          </b>



          {" "}



          {donation.pickup_time}



        </p>






        </div>








        <hr className="my-5"/>









        {/* DONOR DETAILS */}



        <h3


          className="
            text-blue-700
            font-bold
            text-lg
          "


        >



          👤 {t("donorDetails")}



        </h3>
                <p>

          <b>

            {t("name")}:

          </b>


          {" "}


          {donation.donor_name}


        </p>





        <p>

          <b>

            {t("email")}:

          </b>


          {" "}


          {donation.donor_email}


        </p>





        <p>

          <b>

            {t("phoneNumber")}:

          </b>


          {" "}


          {donation.donor_phone}


        </p>





        <p>

          <b>

            {t("address")}:

          </b>


          {" "}


          {donation.donor_address}


        </p>









        {

        calculateDistance(

          agentLatitude,

          agentLongitude,

          donation.donor_latitude,

          donation.donor_longitude

        )

        &&



        <p className="
          text-green-700
          font-semibold
        ">


          📍 {t("donorDistance")}


          {" "}


          {

          calculateDistance(

            agentLatitude,

            agentLongitude,

            donation.donor_latitude,

            donation.donor_longitude

          )

          }


          km


        </p>


        }









        {

        donation.donor_latitude &&

        donation.donor_longitude &&



        <a


          href={

          `https://www.google.com/maps/dir/?api=1&destination=${donation.donor_latitude},${donation.donor_longitude}`

          }


          target="_blank"


          rel="noreferrer"


          className="
            inline-block
            mt-3
            bg-blue-600
            text-white
            px-5
            py-2
            rounded-lg
          "


        >


          🗺 {t("navigateDonor")}


        </a>


        }








        <hr className="my-5"/>









        {/* NGO DETAILS */}



        <h3 className="
          text-green-700
          font-bold
          text-lg
        ">


          🏢 {t("ngoDetails")}


        </h3>








        <p>

          <b>

            {t("name")}:

          </b>


          {" "}


          {donation.ngo_name}


        </p>





        <p>

          <b>

            {t("email")}:

          </b>


          {" "}


          {donation.ngo_email}


        </p>





        <p>

          <b>

            {t("phoneNumber")}:

          </b>


          {" "}


          {donation.ngo_phone}


        </p>





        <p>

          <b>

            {t("address")}:

          </b>


          {" "}


          {donation.ngo_address}


        </p>








        {

        calculateDistance(

          agentLatitude,

          agentLongitude,

          donation.ngo_latitude,

          donation.ngo_longitude

        )

        &&



        <p className="
          text-green-700
          font-semibold
        ">


          📍 {t("ngoDistance")}


          {" "}


          {

          calculateDistance(

            agentLatitude,

            agentLongitude,

            donation.ngo_latitude,

            donation.ngo_longitude

          )

          }


          km


        </p>


        }









        {

        donation.ngo_latitude &&

        donation.ngo_longitude &&



        <a


          href={

          `https://www.google.com/maps/dir/?api=1&destination=${donation.ngo_latitude},${donation.ngo_longitude}`

          }


          target="_blank"


          rel="noreferrer"


          className="
            inline-block
            mt-3
            bg-green-600
            text-white
            px-5
            py-2
            rounded-lg
          "


        >


          🗺 {t("navigateNGO")}


        </a>


        }









        {/* ACTION BUTTONS */}



        <div className="
          mt-6
          flex
          gap-4
          flex-wrap
        ">



        {


        donation.status === "Pickup Scheduled" &&



        <button


          onClick={()=>collectDonation(donation.id)}


          className="
            bg-blue-600
            text-white
            px-5
            py-2
            rounded-lg
          "


        >


          ✔ {t("collectDonation")}


        </button>


        }








        {


        donation.status === "Collected" &&



        <button


          onClick={()=>deliverDonation(donation.id)}


          className="
            bg-green-600
            text-white
            px-5
            py-2
            rounded-lg
          "


        >


          🚚 {t("deliverDonation")}


        </button>


        }









        {


        donation.status === "Delivered" &&



        <div className="
          bg-yellow-100
          text-yellow-800
          px-4
          py-2
          rounded-lg
          font-semibold
        ">


          ✅ {t("waitingAcknowledgement")}


        </div>


        }









        {


        donation.status === "Acknowledged" &&



        <div className="
          bg-green-100
          text-green-700
          px-4
          py-2
          rounded-lg
          font-bold
        ">


          🎉 {t("donationCompleted")}


          <br/>


          ✅ {t("agentAvailable")}


        </div>


        }



        </div>






      </div>



      ))



      }



      </div>



    </div>



  );


}
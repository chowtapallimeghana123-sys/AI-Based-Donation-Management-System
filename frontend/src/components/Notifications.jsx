import { useEffect, useState } from "react";

import {
  Bell,
  CheckCircle,
  Clock,
  Trash2
} from "lucide-react";

import {
  useTranslation
} from "react-i18next";


export default function Notifications() {


  const { t } = useTranslation();


  const [notifications, setNotifications] =
    useState([]);



  const ngo = JSON.parse(
    localStorage.getItem("ngo")
  );


  const donor = JSON.parse(
    localStorage.getItem("donor")
  );



  // ==================================================
  // TRANSLATE NOTIFICATION MESSAGE
  // ==================================================

  const getNotificationMessage = (notification) => {


    if (!notification)
      return "";



    // -----------------------------
    // New Database Format
    // -----------------------------


    switch(notification.message){


      case "newDonationAvailable":

        return t(
          "newDonationAvailable",
          {
            item:
              notification.item_name,

            quantity:
              notification.quantity,

            priority:
              notification.priority
          }
        );



      case "pickupScheduledMessage":

        return t(
          "pickupScheduledMessage",
          {
            pickup_date:
              notification.pickup_date,

            pickup_time:
              notification.pickup_time
          }
        );



      case "packagingNotification":

        return t(
          "packagingNotification",
          {
            item:
              notification.item_name
          }
        );



      case "donationAccepted":

        return t(
          "donationAccepted",
          {
            item:
              notification.item_name,

            ngo:
              notification.ngo_name
          }
        );



      case "donationAcceptedNGO":

        return t(
          "donationAcceptedNGO",
          {
            item:
              notification.item_name
          }
        );



      case "donationCollected":

        return t(
          "donationCollected"
        );



      case "donationDelivered":

        return t(
          "donationDelivered"
        );



      case "donationCompleted":

        return t(
          "donationCompleted"
        );


      default:

        break;

    }





    // ==================================================
    // OLD DATABASE FORMAT SUPPORT
    // ==================================================



    if(
      notification.message?.startsWith(
        "New donation available:"
      )
    ){


      return t(
        "newDonationAvailable",
        {

          item:

            notification.item_name ||

            notification.message
            .replace(
              "New donation available:",
              ""
            )
            .split(".")[0]
            .trim(),


          quantity:

            notification.quantity || "",


          priority:

            notification.priority || ""

        }
      );

    }





    if(
      notification.message?.startsWith(
        "Pickup scheduled on"
      )
    ){


      return t(
        "pickupScheduledMessage",
        {

          pickup_date:
            notification.pickup_date,


          pickup_time:
            notification.pickup_time

        }
      );


    }





    if(
      notification.message?.startsWith(
        "Please prepare your"
      )
    ){


      return t(
        "packagingNotification",
        {

          item:
            notification.item_name

        }
      );


    }





    if(
      notification.message ===
      "Donation collected"
    ){


      return t(
        "donationCollected"
      );


    }





    if(
      notification.message ===
      "Donation delivered successfully"
    ){


      return t(
        "donationDelivered"
      );


    }





    if(
      notification.message ===
      "Donation completed successfully"
    ){


      return t(
        "donationCompleted"
      );


    }





    return notification.message;


  };





  // ==================================================
  // FETCH NOTIFICATIONS
  // ==================================================


  const fetchNotifications = async()=>{


    let url = "";



    if(ngo?.ngo_id){


      url =
      `http://127.0.0.1:8000/notification/ngo/${ngo.ngo_id}`;


    }

    else if(donor?.donor_id){


      url =
      `http://127.0.0.1:8000/notification/donor/${donor.donor_id}`;


    }

    else{


      return;

    }





    try{


      const response =
        await fetch(url);



      const data =
        await response.json();



      setNotifications(data);


    }

    catch(error){


      console.log(
        "Notification Fetch Error:",
        error
      );


    }


  };





  useEffect(()=>{


    fetchNotifications();



    const interval =
      setInterval(
        fetchNotifications,
        5000
      );



    return ()=>clearInterval(interval);


  },[]);





  // ==================================================
  // MARK AS READ
  // ==================================================


  const markAsRead = async(id)=>{


    try{


      await fetch(
        `http://127.0.0.1:8000/notification/read/${id}`,
        {
          method:"PUT"
        }
      );



      fetchNotifications();


    }

    catch(error){


      console.log(
        "Mark Read Error:",
        error
      );


    }


  };





  // ==================================================
  // DELETE NOTIFICATION
  // ==================================================


  const deleteNotification = async(id)=>{


    try{


      await fetch(
        `http://127.0.0.1:8000/notification/delete/${id}`,
        {
          method:"DELETE"
        }
      );



      setNotifications(
        notifications.filter(
          (n)=>n.id!==id
        )
      );


    }

    catch(error){


      console.log(
        "Delete Notification Error:",
        error
      );


    }


  };
  // ==================================================
  // UI
  // ==================================================


  return (

    <div
      className="
        bg-white
        shadow
        rounded-xl
        p-6
        mt-8
      "
    >


      <h2
        className="
          text-2xl
          font-bold
          text-green-700
          mb-5
          flex
          items-center
          gap-2
        "
      >

        <Bell />

        {t("notifications")}

      </h2>





      {
        notifications.length === 0

        ?

        (

          <p
            className="
              text-gray-500
            "
          >

            {t("noNotifications")}

          </p>

        )


        :


        (

          <div
            className="
              space-y-4
            "
          >


            {
              notifications.map(
                (notification)=>(


                  <div

                    key={
                      notification.id
                    }

                    className={

                      notification.is_read

                      ?

                      `
                      border
                      rounded-xl
                      p-4
                      bg-green-50
                      `

                      :

                      `
                      border
                      rounded-xl
                      p-4
                      bg-yellow-50
                      `

                    }

                  >



                    <div
                      className="
                        flex
                        justify-between
                        gap-4
                      "
                    >




                      <div
                        className="
                          flex-1
                        "
                      >



                        <p
                          className="
                            font-semibold
                            text-gray-800
                          "
                        >

                          {
                            getNotificationMessage(
                              notification
                            )
                          }


                        </p>






                        <p
                          className="
                            text-sm
                            text-gray-500
                            flex
                            items-center
                            gap-2
                            mt-2
                          "
                        >

                          <Clock size={15}/>


                          {
                            new Date(
                              notification.created_at
                            )
                            .toLocaleString()
                          }


                        </p>



                      </div>








                      <div
                        className="
                          flex
                          items-center
                          gap-2
                        "
                      >



                        {
                          notification.is_read


                          ?


                          (

                            <span

                              className="
                                text-green-600
                                font-bold
                                flex
                                items-center
                                gap-1
                              "

                            >

                              <CheckCircle
                                size={18}
                              />


                              {
                                t("read")
                              }


                            </span>


                          )


                          :


                          (

                            <button

                              onClick={()=>
                                markAsRead(
                                  notification.id
                                )
                              }


                              className="
                                bg-blue-600
                                hover:bg-blue-700
                                text-white
                                px-4
                                py-2
                                rounded-lg
                              "

                            >

                              {
                                t("markRead")
                              }


                            </button>


                          )

                        }








                        <button

                          onClick={()=>
                            deleteNotification(
                              notification.id
                            )
                          }


                          className="
                            bg-red-600
                            hover:bg-red-700
                            text-white
                            px-3
                            py-2
                            rounded-lg
                            flex
                            items-center
                            gap-1
                          "

                        >

                          <Trash2
                            size={16}
                          />


                          {
                            t("delete")
                          }


                        </button>





                      </div>




                    </div>




                  </div>



                )

              )

            }


          </div>


        )


      }



    </div>


  );


}
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";


export default function DemandList({ refresh }) {


  const { t } = useTranslation();


  const [demands,setDemands] = useState([]);




  const loadDemands = async()=>{


    try{


      const response =
      await fetch(

        "http://127.0.0.1:8000/demand/all"

      );



      const data =
      await response.json();



      setDemands(data);



    }


    catch(error){


      console.log(error);


    }


  };






  useEffect(()=>{


    loadDemands();


  },[refresh]);







  return (


    <div className="
      bg-white
      rounded-xl
      shadow-lg
      p-6
      mt-8
    ">



      <h2 className="
        text-2xl
        font-bold
        mb-5
        text-green-700
      ">


        {t("currentDemands")}


      </h2>







      {
        demands.length===0


        ?


        (

          <p className="text-gray-500">


            {t("noDemandsAvailable")}


          </p>


        )


        :


        (



        <table className="w-full">





          <thead>


            <tr className="border-b">





              <th className="text-left p-3">

                {t("item")}

              </th>





              <th className="text-left p-3">

                {t("quantity")}

              </th>





              <th className="text-left p-3">

                {t("priority")}

              </th>





              <th className="text-left p-3">

                {t("expiry")}

              </th>





            </tr>


          </thead>







          <tbody>




          {


          demands.map((demand)=>(




            <tr

              key={demand.id}

              className="
                border-b
                hover:bg-green-50
              "

            >





              <td className="p-3">

                {demand.item_name}

              </td>





              <td className="p-3">

                {demand.quantity}

              </td>





              <td className="p-3">

                {t(
                  demand.priority.toLowerCase()
                )}

              </td>





              <td className="p-3">

                {demand.expiry_date}

              </td>





            </tr>





          ))



          }



          </tbody>







        </table>



        )


      }




    </div>


  );


}
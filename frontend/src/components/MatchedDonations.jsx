import { useTranslation } from "react-i18next";


export default function MatchedDonations({ matches }) {

  const { t } = useTranslation();


  if (!matches || matches.length === 0) {

    return null;

  }



  // Convert backend reasons into translated text

  const translateReason = (reason, ngo) => {

    if (reason.includes("Exact item match")) {

      return t("exactItemMatch");

    }


    if (reason.includes("Strong semantic similarity")) {

      return t(
        "strongSemanticSimilarity",
        {
          score: ngo.match_score
        }
      );

    }


    if (reason.includes("Partial quantity available")) {

      return t("partialQuantityAvailable");

    }


    if (reason.includes("High priority NGO")) {

      return t("highPriorityNGO");

    }


    if (reason.includes("Nearby NGO")) {

      return t(
        "nearbyNGO",
        {
          distance: ngo.distance_km
        }
      );

    }


    return reason;

  };



  return (

    <div className="
      bg-green-50
      rounded-xl
      p-6
      mt-6
    ">


      <h2 className="
        text-2xl
        font-bold
        text-green-700
        mb-5
      ">

        {t("matchedNGOs") || "Matched NGOs"}

      </h2>




      <div className="
        grid
        md:grid-cols-2
        gap-5
      ">


        {

          matches.map((ngo,index)=>(


            <div

              key={index}

              className="
                bg-white
                border
                rounded-xl
                p-5
                shadow
              "

            >


              <h3 className="
                text-xl
                font-bold
                text-gray-800
              ">

                {ngo.ngo_name}

              </h3>





              <p className="mt-3">

                <b>
                  {t("matchScore") || "Match Score"}:
                </b>

                {" "}

                {ngo.match_score}%

              </p>





              <p>

                <b>
                  {t("distance") || "Distance"}:
                </b>

                {" "}


                {

                  ngo.distance_km !== null &&
                  ngo.distance_km !== undefined

                  ?

                  t(
                    "nearbyNGO",
                    {
                      distance: ngo.distance_km
                    }
                  )


                  :

                  t("locationUnavailable") ||
                  "Location unavailable"

                }


              </p>







              <div className="mt-3">


                <b>
                  {t("reasons") || "Reasons"}:
                </b>




                {

                  ngo.reasons?.map((reason,i)=>(


                    <p

                      key={i}

                      className="
                        text-green-700
                      "

                    >

                      ✔ {translateReason(reason,ngo)}

                    </p>



                  ))

                }



              </div>



            </div>



          ))

        }



      </div>



    </div>

  );

}
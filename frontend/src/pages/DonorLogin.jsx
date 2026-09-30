import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";


export default function DonorLogin() {


  const navigate = useNavigate();

  const { t } = useTranslation();


  const [email, setEmail] = useState("");

  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);



  const handleLogin = async (e) => {

    e.preventDefault();


    if (!email || !password) {

      alert(
        t("enterEmailPassword")
      );

      return;

    }


    setLoading(true);



    try {


      const response = await fetch(

        "http://127.0.0.1:8000/donor/login",

        {

          method:"POST",

          headers:{
            "Content-Type":"application/json"
          },

          body:JSON.stringify({

            email,

            password

          })

        }

      );



      const data = await response.json();



      if(!response.ok){

        alert(
          data.detail ||
          t("loginFailed")
        );

        return;

      }




      localStorage.setItem(

        "donor",

        JSON.stringify(data)

      );



      alert(
        t("loginSuccess")
      );



      navigate(
        "/donor-dashboard"
      );



    }


    catch(error){


      console.log(error);



      alert(
        t("serverError")
      );


    }


    finally{


      setLoading(false);


    }



  };




  return(


    <div className="
      min-h-screen
      bg-blue-50
      flex
      justify-center
      items-center
    ">



      <div className="
        bg-white
        shadow-xl
        rounded-2xl
        p-10
        w-[420px]
      ">



        <h1 className="
          text-3xl
          font-bold
          text-center
          text-blue-700
        ">


          {t("donorLogin")}


        </h1>




        <p className="
          text-center
          text-gray-500
          mt-2
          mb-8
        ">


          {t("trackDonations")}


        </p>





        <form

          onSubmit={handleLogin}

          className="space-y-5"

        >




          <div>


            <label className="font-semibold">

              {t("email")}

            </label>



            <input

              type="email"

              className="
                w-full
                border
                rounded-lg
                p-3
                mt-2
              "

              placeholder={
                t("enterEmail")
              }

              value={email}

              onChange={
                e=>setEmail(e.target.value)
              }

            />


          </div>







          <div>


            <label className="font-semibold">

              {t("password")}

            </label>



            <input

              type="password"

              className="
                w-full
                border
                rounded-lg
                p-3
                mt-2
              "

              placeholder={
                t("enterPassword")
              }


              value={password}


              onChange={
                e=>setPassword(e.target.value)
              }


            />


          </div>







          <button

            type="submit"

            disabled={loading}

            className="
              w-full
              bg-blue-600
              text-white
              py-3
              rounded-lg
              hover:bg-blue-700
              disabled:bg-gray-400
            "

          >


            {

              loading

              ?

              t("loggingIn")

              :

              t("login")

            }



          </button>





        </form>




      </div>




    </div>


  );


}
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Truck, ArrowLeft } from "lucide-react";
import { useTranslation } from "react-i18next";


export default function DeliveryAgentAuth() {


  const { t } = useTranslation();


  const navigate = useNavigate();



  // BACK TO HOME

  const goBack = () => {

    navigate("/");

  };




  const [activeTab, setActiveTab] = useState("login");



  const [loginData, setLoginData] = useState({

    email: "",

    password: ""

  });




  const [registerData, setRegisterData] = useState({

    full_name: "",

    email: "",

    phone: "",

    password: ""

  });




  const [loading, setLoading] = useState(false);





  const handleLoginChange = (e) => {


    setLoginData({

      ...loginData,

      [e.target.name]: e.target.value

    });


  };







  const handleRegisterChange = (e) => {


    setRegisterData({

      ...registerData,

      [e.target.name]: e.target.value

    });


  };








  const loginAgent = async(e)=>{


    e.preventDefault();


    try{


      setLoading(true);



      const response = await fetch(

        `http://127.0.0.1:8000/agent/login?email=${encodeURIComponent(
          loginData.email
        )}&password=${encodeURIComponent(
          loginData.password
        )}`,

        {

          method:"POST"

        }

      );




      const data =
        await response.json();





      if(!response.ok){


        alert(

          data.detail ||

          t("loginFailed")

        );


        return;


      }







      localStorage.setItem(

        "agent",

        JSON.stringify(data)

      );






      alert(

        t("loginSuccess")

      );





      navigate("/agent-dashboard");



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













  const registerAgent = async(e)=>{


    e.preventDefault();



    try{


      setLoading(true);




      const response = await fetch(

        `http://127.0.0.1:8000/agent/register?full_name=${encodeURIComponent(
          registerData.full_name
        )}&email=${encodeURIComponent(
          registerData.email
        )}&phone=${encodeURIComponent(
          registerData.phone
        )}&password=${encodeURIComponent(
          registerData.password
        )}`,

        {

          method:"POST"

        }

      );





      const data =
        await response.json();






      if(!response.ok){


        alert(

          data.detail ||

          t("registrationFailed")

        );


        return;


      }







      alert(

        t("registrationSuccess")

      );






      setRegisterData({

        full_name:"",

        email:"",

        phone:"",

        password:""

      });




      setActiveTab("login");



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









  return (


    <div className="
      min-h-screen
      bg-orange-50
      flex
      justify-center
      items-center
      p-6
    ">



      <div className="
        bg-white
        shadow-xl
        rounded-2xl
        w-full
        max-w-md
        overflow-hidden
      ">





        {/* HEADER */}



        <div className="
          bg-orange-600
          text-white
          py-6
          px-6
        ">



          <button


            onClick={goBack}



            className="
              flex
              items-center
              gap-2
              text-white
              hover:text-orange-200
              mb-4
            "


          >


            <ArrowLeft size={20}/>


            {t("back")}


          </button>







          <div className="text-center">


            <Truck

              size={60}

              className="
                mx-auto
                mb-3
              "

            />





            <h1 className="
              text-3xl
              font-bold
            ">



              {t("deliveryAgent")}



            </h1>






            <p className="
              text-orange-100
              mt-2
            ">



              {t("deliveryAgentDesc")}



            </p>





          </div>




        </div>









        {/* TABS */}



        <div className="flex">



          <button


            onClick={()=>setActiveTab("login")}



            className={`flex-1 py-3 font-bold ${
              activeTab==="login"
              ?
              "bg-orange-600 text-white"
              :
              "bg-gray-100 text-gray-700"
            }`}



          >



            {t("login")}



          </button>







          <button


            onClick={()=>setActiveTab("register")}



            className={`flex-1 py-3 font-bold ${
              activeTab==="register"
              ?
              "bg-orange-600 text-white"
              :
              "bg-gray-100 text-gray-700"
            }`}



          >



            {t("register")}



          </button>




        </div>









        <div className="p-8">





        {

        activeTab==="login" && (



        <form

          onSubmit={loginAgent}

          className="space-y-5"

        >



          <input

            type="email"

            name="email"

            placeholder={t("email")}

            value={loginData.email}

            onChange={handleLoginChange}

            className="
              w-full
              border
              rounded-lg
              p-3
            "

            required

          />






          <input

            type="password"

            name="password"

            placeholder={t("password")}

            value={loginData.password}

            onChange={handleLoginChange}

            className="
              w-full
              border
              rounded-lg
              p-3
            "

            required

          />






          <button

            type="submit"

            disabled={loading}

            className="
              w-full
              bg-orange-600
              text-white
              py-3
              rounded-lg
              font-bold
            "

          >



            {

            loading

            ?

            t("loading")

            :

            t("login")

            }



          </button>






        </form>


        )

        }









        {

        activeTab==="register" && (



        <form

          onSubmit={registerAgent}

          className="space-y-5"

        >





          <input

            type="text"

            name="full_name"

            placeholder={t("fullName")}

            value={registerData.full_name}

            onChange={handleRegisterChange}

            className="
              w-full
              border
              rounded-lg
              p-3
            "

            required

          />






          <input

            type="email"

            name="email"

            placeholder={t("email")}

            value={registerData.email}

            onChange={handleRegisterChange}

            className="
              w-full
              border
              rounded-lg
              p-3
            "

            required

          />







          <input

            type="text"

            name="phone"

            placeholder={t("phone")}

            value={registerData.phone}

            onChange={handleRegisterChange}

            className="
              w-full
              border
              rounded-lg
              p-3
            "

            required

          />







          <input

            type="password"

            name="password"

            placeholder={t("password")}

            value={registerData.password}

            onChange={handleRegisterChange}

            className="
              w-full
              border
              rounded-lg
              p-3
            "

            required

          />







          <button

            type="submit"

            disabled={loading}

            className="
              w-full
              bg-orange-600
              text-white
              py-3
              rounded-lg
              font-bold
            "

          >



            {

            loading

            ?

            t("loading")

            :

            t("register")

            }



          </button>







        </form>


        )

        }





        </div>





      </div>




    </div>


  );


}
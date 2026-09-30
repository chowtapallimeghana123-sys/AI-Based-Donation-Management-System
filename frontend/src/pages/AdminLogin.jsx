import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useTranslation } from "react-i18next";


export default function AdminLogin() {


  const navigate = useNavigate();


  const { t } = useTranslation();



  const [username, setUsername] = useState("");

  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);







  const login = async () => {


    if (!username || !password) {

      alert(t("enterUsernamePassword"));

      return;

    }




    try {


      setLoading(true);



      const res = await axios.post(

        "http://127.0.0.1:8000/admin/login",

        {
          username,
          password
        }

      );





      localStorage.setItem(

        "admin",

        JSON.stringify(res.data)

      );





      alert(t("loginSuccess"));



      navigate("/admin-dashboard");



    }



    catch(err) {



      console.log(err);



      alert(

        err.response?.data?.detail ||

        t("loginFailed")

      );


    }



    finally {


      setLoading(false);


    }


  };








  return (


    <div className="min-h-screen flex items-center justify-center bg-gray-100">



      <div className="bg-white rounded-xl shadow-lg p-8 w-[420px]">







        {/* BACK BUTTON */}


        <button


          type="button"


          onClick={() => navigate("/")}


          className="mb-5 flex items-center gap-2 text-blue-600 hover:text-blue-800 font-semibold"


        >


          ← {t("back")}


        </button>









        <h1 className="text-3xl font-bold text-center text-blue-700">


          {t("adminLogin")}


        </h1>









        <p className="text-center text-gray-500 mt-2">


          {t("aiDonationSystem")}


        </p>









        <input



          type="text"



          placeholder={t("username")}



          value={username}



          onChange={(e)=>setUsername(e.target.value)}



          className="w-full border rounded-lg p-3 mt-6"



        />









        <input



          type="password"



          placeholder={t("password")}



          value={password}



          onChange={(e)=>setPassword(e.target.value)}



          className="w-full border rounded-lg p-3 mt-4"



        />











        <button



          type="button"



          onClick={login}



          disabled={loading}



          className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white rounded-lg p-3 mt-6 font-bold"



        >



          {


            loading

            ?

            t("loggingIn")

            :

            t("login")


          }



        </button>







      </div>



    </div>


  );


}
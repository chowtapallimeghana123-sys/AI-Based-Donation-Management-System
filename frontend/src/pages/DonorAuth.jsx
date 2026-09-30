import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useTranslation } from "react-i18next";

import {
  HeartHandshake,
  User,
  Mail,
  Phone,
  MapPin,
  Lock,
  ArrowLeft
} from "lucide-react";


export default function DonorAuth(){


  const navigate = useNavigate();

  const { t } = useTranslation();


  const [isLogin,setIsLogin] = useState(true);

  const [loading,setLoading] = useState(false);



  const [loginData,setLoginData] = useState({

    email:"",
    password:""

  });



  const [registerData,setRegisterData] = useState({

    full_name:"",
    email:"",
    phone:"",
    address:"",
    password:"",
    confirmPassword:""

  });





  // ============================
  // DONOR LOGIN
  // ============================

  const login = async()=>{


    if(
      !loginData.email ||
      !loginData.password
    ){

      alert(
        t("enterEmailPassword")
      );

      return;

    }



    try{


      setLoading(true);



      const res = await axios.post(

        "http://127.0.0.1:8000/donor/login",

        {

          email:loginData.email,

          password:loginData.password

        }

      );



      localStorage.setItem(

        "donor",

        JSON.stringify(res.data)

      );



      alert(
        t("loginSuccess")
      );


      navigate("/donor-dashboard");


    }

    catch(err){


      console.log(err);


      alert(

        err.response?.data?.detail ||

        t("loginFailed")

      );


    }

    finally{

      setLoading(false);

    }


  };





  // ============================
  // DONOR REGISTER
  // ============================


  const register = async()=>{


    if(

      !registerData.full_name ||

      !registerData.email ||

      !registerData.phone ||

      !registerData.address ||

      !registerData.password ||

      !registerData.confirmPassword

    ){

      alert(
        t("fillAllFields")
      );

      return;

    }




    if(

      registerData.password !==

      registerData.confirmPassword

    ){

      alert(
        t("passwordMismatch")
      );

      return;

    }




    try{


      setLoading(true);



      await axios.post(

        "http://127.0.0.1:8000/donor/register",

        {

          full_name:registerData.full_name,

          email:registerData.email,

          phone:registerData.phone,

          address:registerData.address,

          password:registerData.password

        }

      );



      alert(
        t("registrationSuccess")
      );



      setRegisterData({

        full_name:"",
        email:"",
        phone:"",
        address:"",
        password:"",
        confirmPassword:""

      });



      setIsLogin(true);



    }

    catch(err){


      console.log(err);


      alert(

        err.response?.data?.detail ||

        t("registrationFailed")

      );


    }

    finally{


      setLoading(false);


    }


  };
return(

<div className="
min-h-screen
flex
items-center
justify-center
bg-gradient-to-br
from-green-100
via-white
to-green-200
p-6
">


<div className="
bg-white
rounded-3xl
shadow-2xl
w-full
max-w-md
p-8
">



{/* BACK */}

<button

onClick={()=>navigate("/")}

className="
flex
items-center
gap-2
text-green-700
font-semibold
mb-6
"

>

<ArrowLeft size={18}/>

{t("back")}

</button>





{/* ICON */}

<div className="
flex
justify-center
mb-4
">


<div className="
bg-green-600
p-4
rounded-full
">


<HeartHandshake

size={40}

className="text-white"

/>


</div>


</div>






<h1 className="
text-3xl
font-bold
text-center
text-green-700
">

{t("donorPortal")}

</h1>



<p className="
text-center
text-gray-500
mt-2
">

{t("aiDonationSystem")}

</p>









{/* SWITCH */}

<div className="
grid
grid-cols-2
mt-8
bg-gray-100
rounded-xl
overflow-hidden
">


<button

onClick={()=>setIsLogin(true)}

className={

`
py-3
font-semibold
${
isLogin
?
"bg-green-600 text-white"
:
"text-gray-600"
}
`

}

>

{t("login")}

</button>







<button

onClick={()=>setIsLogin(false)}

className={

`
py-3
font-semibold
${
!isLogin
?
"bg-green-600 text-white"
:
"text-gray-600"
}
`

}

>

{t("register")}

</button>



</div>









{
isLogin ?


<div className="
mt-8
space-y-4
">



<div className="relative">

<Mail

size={18}

className="
absolute
left-4
top-4
text-gray-400
"

/>


<input

type="email"

placeholder={t("email")}

value={loginData.email}

onChange={(e)=>

setLoginData({

...loginData,

email:e.target.value

})

}

className="
w-full
border
rounded-xl
pl-11
py-3
outline-none
"

/>


</div>







<div className="relative">


<Lock

size={18}

className="
absolute
left-4
top-4
text-gray-400
"

/>



<input

type="password"

placeholder={t("password")}

value={loginData.password}

onChange={(e)=>

setLoginData({

...loginData,

password:e.target.value

})

}

className="
w-full
border
rounded-xl
pl-11
py-3
outline-none
"

/>


</div>








<button

onClick={login}

disabled={loading}

className="
w-full
bg-green-600
hover:bg-green-700
text-white
rounded-xl
py-3
font-bold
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



</div>





:





<div className="
mt-8
space-y-4
">





<div className="relative">


<User

size={18}

className="
absolute
left-4
top-4
text-gray-400
"

/>


<input

type="text"

placeholder={t("fullName")}

value={registerData.full_name}

onChange={(e)=>

setRegisterData({

...registerData,

full_name:e.target.value

})

}

className="
w-full
border
rounded-xl
pl-11
py-3
outline-none
"

/>


</div>








<div className="relative">


<Mail

size={18}

className="
absolute
left-4
top-4
text-gray-400
"

/>



<input

type="email"

placeholder={t("email")}

value={registerData.email}

onChange={(e)=>

setRegisterData({

...registerData,

email:e.target.value

})

}

className="
w-full
border
rounded-xl
pl-11
py-3
outline-none
"

/>


</div>







<div className="relative">


<Phone

size={18}

className="
absolute
left-4
top-4
text-gray-400
"

/>


<input

type="text"

placeholder={t("phone")}

value={registerData.phone}

onChange={(e)=>

setRegisterData({

...registerData,

phone:e.target.value

})

}

className="
w-full
border
rounded-xl
pl-11
py-3
outline-none
"

/>


</div>







<div className="relative">


<MapPin

size={18}

className="
absolute
left-4
top-4
text-gray-400
"

/>


<input

type="text"

placeholder={t("address")}

value={registerData.address}

onChange={(e)=>

setRegisterData({

...registerData,

address:e.target.value

})

}

className="
w-full
border
rounded-xl
pl-11
py-3
outline-none
"

/>


</div>








<div className="relative">


<Lock

size={18}

className="
absolute
left-4
top-4
text-gray-400
"

/>


<input

type="password"

placeholder={t("password")}

value={registerData.password}

onChange={(e)=>

setRegisterData({

...registerData,

password:e.target.value

})

}

className="
w-full
border
rounded-xl
pl-11
py-3
outline-none
"

/>


</div>







<div className="relative">


<Lock

size={18}

className="
absolute
left-4
top-4
text-gray-400
"

/>


<input

type="password"

placeholder={t("confirmPassword")}

value={registerData.confirmPassword}

onChange={(e)=>

setRegisterData({

...registerData,

confirmPassword:e.target.value

})

}

className="
w-full
border
rounded-xl
pl-11
py-3
outline-none
"

/>


</div>







<button

onClick={register}

disabled={loading}

className="
w-full
bg-green-600
hover:bg-green-700
text-white
rounded-xl
py-3
font-bold
"

>


{

loading

?

t("registering")

:

t("register")

}


</button>





</div>



}



</div>


</div>


);


}
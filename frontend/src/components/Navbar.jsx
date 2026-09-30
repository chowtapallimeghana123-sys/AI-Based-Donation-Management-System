import { useEffect, useState } from "react";
import { HeartHandshake, Menu, X } from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";


export default function Navbar() {


  const { t, i18n } = useTranslation();



  const [mobileOpen, setMobileOpen] = useState(false);





  // ==============================
  // LANGUAGE CHANGE
  // ==============================


  const changeLanguage = (e)=>{


    const lang = e.target.value;


    i18n.changeLanguage(lang);


    localStorage.setItem(
      "language",
      lang
    );


  };








  // ==============================
  // LOAD SAVED LANGUAGE
  // ==============================


  useEffect(()=>{


    const savedLanguage =
      localStorage.getItem(
        "language"
      );


    if(savedLanguage){


      i18n.changeLanguage(
        savedLanguage
      );


    }


  },[]);









  return (


    <nav

      className="
        w-full
        px-6
        lg:px-10
        py-5
        flex
        items-center
        justify-between
        bg-white
        shadow-sm
        relative
      "

    >







      {/* LOGO */}



      <Link

        to="/"

        className="
          flex
          items-center
          gap-3
        "

      >



        <div

          className="
            bg-green-600
            text-white
            p-2
            rounded-xl
          "

        >

          <HeartHandshake size={28}/>


        </div>





        <h1

          className="
            text-2xl
            font-bold
            text-green-700
          "

        >


          {t("appName")}


        </h1>



      </Link>










      {/* DESKTOP MENU */}



      <div


        className="
          hidden
          lg:flex
          items-center
          gap-7
          font-semibold
        "


      >



        <Link

          to="/"

          className="
            hover:text-green-600
          "

        >

          {t("home")}

        </Link>






        <Link

          to="/about"

          className="
            hover:text-green-600
          "

        >

          {t("about")}

        </Link>







        <Link

          to="/features"

          className="
            hover:text-green-600
          "

        >

          {t("features")}

        </Link>






        <Link

          to="/contact"

          className="
            hover:text-green-600
          "

        >

          {t("contact")}

        </Link>



      </div>









      {/* RIGHT SECTION */}



      <div

        className="
          hidden
          lg:flex
          items-center
          gap-3
        "

      >






        {/* LANGUAGE */}



        <select


          value={
            i18n.language
          }


          onChange={changeLanguage}


          className="
            border
            rounded-lg
            px-3
            py-2
            outline-none
          "


        >



          <option value="en">
            English
          </option>



          <option value="te">
            తెలుగు
          </option>



          <option value="hi">
            हिन्दी
          </option>



          <option value="kn">
            ಕನ್ನಡ
          </option>



          <option value="ta">
            தமிழ்
          </option>



        </select>









        {/* DONOR */}



        <Link

          to="/donor-auth"

          className="
            bg-green-600
            text-white
            px-4
            py-2
            rounded-lg
            hover:bg-green-700
          "

        >


          {t("donor")}


        </Link>









        {/* NGO */}



        <Link

          to="/ngo-auth"

          className="
            border
            border-blue-600
            text-blue-700
            px-4
            py-2
            rounded-lg
            hover:bg-blue-50
          "

        >


          {t("ngo")}


        </Link>









        {/* DELIVERY AGENT */}



        <Link

          to="/agent-auth"

          className="
            border
            border-orange-500
            text-orange-600
            px-4
            py-2
            rounded-lg
            hover:bg-orange-50
          "

        >


          {t("agent")}


        </Link>









        {/* ADMIN */}



        <Link

          to="/admin-login"

          className="
            border
            border-gray-700
            text-gray-700
            px-4
            py-2
            rounded-lg
            hover:bg-gray-100
          "

        >


          {t("admin")}


        </Link>





      </div>









      {/* MOBILE MENU BUTTON */}



      <button


        className="
          lg:hidden
          text-gray-700
        "


        onClick={()=>setMobileOpen(!mobileOpen)}


      >


        {

        mobileOpen

        ?

        <X size={28}/>

        :

        <Menu size={28}/>

        }


      </button>









      {/* MOBILE MENU */}



      {

      mobileOpen && (


      <div


        className="
          absolute
          top-full
          left-0
          w-full
          bg-white
          shadow-lg
          p-6
          flex
          flex-col
          gap-4
          lg:hidden
          z-50
        "


      >





        <Link to="/">
          {t("home")}
        </Link>


        <Link to="/about">
          {t("about")}
        </Link>


        <Link to="/features">
          {t("features")}
        </Link>


        <Link to="/contact">
          {t("contact")}
        </Link>





        <select

          value={i18n.language}

          onChange={changeLanguage}

          className="
            border
            rounded-lg
            px-3
            py-2
          "

        >

          <option value="en">
            English
          </option>

          <option value="te">
            తెలుగు
          </option>

          <option value="hi">
            हिन्दी
          </option>

          <option value="kn">
            ಕನ್ನಡ
          </option>

          <option value="ta">
            தமிழ்
          </option>


        </select>





        <Link
          to="/donor-auth"
          className="bg-green-600 text-white px-4 py-2 rounded-lg text-center"
        >

          {t("donor")}

        </Link>




        <Link
          to="/ngo-auth"
          className="border border-blue-600 text-blue-700 px-4 py-2 rounded-lg text-center"
        >

          {t("ngo")}

        </Link>





        <Link
          to="/agent-auth"
          className="border border-orange-500 text-orange-600 px-4 py-2 rounded-lg text-center"
        >

          {t("agent")}

        </Link>





        <Link
          to="/admin-login"
          className="border border-gray-700 text-gray-700 px-4 py-2 rounded-lg text-center"
        >

          {t("admin")}

        </Link>





      </div>


      )

      }





    </nav>


  );


}
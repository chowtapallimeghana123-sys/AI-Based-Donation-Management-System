import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

export default function Hero() {

  const navigate = useNavigate();

  const { t } = useTranslation();

  return (

    <section
      className="
      min-h-[85vh]
      flex
      items-center
      px-10
      bg-gradient-to-br
      from-green-50
      to-white
    "
    >

      <div
        className="
        max-w-6xl
        mx-auto
        grid
        md:grid-cols-2
        gap-12
        items-center
      "
      >

        {/* LEFT CONTENT */}

        <motion.div

          initial={{
            opacity: 0,
            x: -50
          }}

          animate={{
            opacity: 1,
            x: 0
          }}

          transition={{
            duration: 0.7
          }}

        >

          <h1
            className="
            text-5xl
            font-bold
            leading-tight
            text-gray-900
          "
          >

            {t("heroTitle1")}

            <br />

            <span className="text-green-600">

              {t("heroTitle2")}

            </span>

          </h1>

          <p
            className="
            mt-6
            text-lg
            text-gray-600
            max-w-lg
          "
          >

            {t("heroDescription")}

          </p>

          <div
            className="
            flex
            gap-5
            mt-8
          "
          >

            {/* DONATE BUTTON */}

            <button

              onClick={() => navigate("/donor-auth")}

              className="
              flex
              items-center
              gap-2
              bg-green-600
              text-white
              px-7
              py-4
              rounded-full
              text-lg
              hover:bg-green-700
              transition
              shadow-lg
            "

            >

              {t("startDonation")}

              <ArrowRight size={20} />

            </button>

            {/* LEARN MORE */}

            <button

              className="
              border
              border-green-600
              text-green-700
              px-7
              py-4
              rounded-full
              hover:bg-green-50
              transition
            "

            >

              {t("learnMore")}

            </button>

          </div>

        </motion.div>

        {/* RIGHT CONTENT */}

        <motion.div

          initial={{
            opacity: 0,
            scale: 0.8
          }}

          animate={{
            opacity: 1,
            scale: 1
          }}

          transition={{
            duration: 0.8
          }}

          className="
          flex
          justify-center
        "

        >

          <div

            className="
            w-[420px]
            h-[420px]
            rounded-full
            bg-green-100
            flex
            items-center
            justify-center
            shadow-xl
          "

          >

            <div
              className="
              text-center
              text-green-700
            "
            >

              <div
                className="
                text-7xl
                mb-5
              "
              >
                🤝
              </div>

              <h2
                className="
                text-3xl
                font-bold
              "
              >

                {t("appName")}

              </h2>

              <p
                className="
                mt-2
                text-lg
              "
              >

                {t("smartMatching")}

              </p>

            </div>

          </div>

        </motion.div>

      </div>

    </section>

  );

}
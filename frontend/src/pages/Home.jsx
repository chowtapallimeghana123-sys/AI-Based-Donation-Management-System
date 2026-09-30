import { motion } from "framer-motion";

import {
  HeartHandshake,
  Camera,
  Brain,
  Truck,
  Building2
} from "lucide-react";

import { useTranslation } from "react-i18next";

import { Link } from "react-router-dom";

import Navbar from "../components/Navbar";

export default function Home() {

  const { t } = useTranslation();

  const features = [

    {
      icon: <Camera size={40} />,
      title: t("aiScanner"),
      desc: t("aiScannerDesc")
    },

    {
      icon: <Brain size={40} />,
      title: t("smartMatching"),
      desc: t("smartMatchingDesc")
    },

    {
      icon: <Truck size={40} />,
      title: t("pickupTracking"),
      desc: t("pickupTrackingDesc")
    },

    {
      icon: <Building2 size={40} />,
      title: t("ngoNetwork"),
      desc: t("ngoNetworkDesc")
    }

  ];

  const steps = [

    {
      number: "01",
      title: t("step1Title"),
      desc: t("step1Desc")
    },

    {
      number: "02",
      title: t("step2Title"),
      desc: t("step2Desc")
    },

    {
      number: "03",
      title: t("step3Title"),
      desc: t("step3Desc")
    }

  ];

  return (

    <div className="min-h-screen bg-gray-50">

      <Navbar />

      {/* HERO */}

      <section className="bg-green-50 py-20">

        <div
          className="
          max-w-6xl
          mx-auto
          px-10
          grid
          md:grid-cols-2
          gap-10
          items-center
          "
        >

          <motion.div

            initial={{
              opacity: 0,
              x: -50
            }}

            animate={{
              opacity: 1,
              x: 0
            }}

          >

            <h1
              className="
              text-5xl
              font-bold
              text-green-700
              leading-tight
              "
            >

              {t("heroTitle")}

            </h1>

            <p
              className="
              mt-6
              text-gray-600
              text-lg
              "
            >

              {t("heroDescription")}

            </p>

            <div
              className="
              mt-8
              flex
              gap-4
              "
            >

              <Link

                to="/donor-auth"

                className="
                bg-green-600
                text-white
                px-6
                py-3
                rounded-xl
                font-bold
                hover:bg-green-700
                "

              >

                {t("startDonation")}

              </Link>

              <Link

                to="/ngo-auth"

                className="
                border
                border-green-600
                text-green-700
                px-6
                py-3
                rounded-xl
                font-bold
                hover:bg-green-100
                "

              >

                {t("joinNGO")}

              </Link>

            </div>

          </motion.div>

          <motion.div

            initial={{
              opacity: 0,
              scale: 0.8
            }}

            animate={{
              opacity: 1,
              scale: 1
            }}

            className="flex justify-center"

          >

            <div
              className="
              bg-green-600
              text-white
              rounded-3xl
              p-10
              shadow-xl
              "
            >

              <HeartHandshake size={160} />

            </div>

          </motion.div>

        </div>

      </section>
            {/* ================= USER PORTALS ================= */}

      <section className="py-16 bg-white">

        <div className="max-w-6xl mx-auto px-10">

          <h2 className="text-4xl font-bold text-center text-green-700 mb-12">
            {t("choosePortal")}
          </h2>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">

            {/* DONOR */}

            <Link
              to="/donor-auth"
              className="bg-green-50 rounded-2xl shadow-lg p-8 hover:scale-105 transition duration-300"
            >

              <div className="flex justify-center">
                <HeartHandshake
                  size={60}
                  className="text-green-600"
                />
              </div>

              <h3 className="text-2xl font-bold text-center mt-5">
                {t("donorPortal")}
              </h3>

              <p className="text-center mt-3 text-gray-600">
                {t("donorPortalDesc")}
              </p>

            </Link>



            {/* NGO */}

            <Link
              to="/ngo-auth"
              className="bg-blue-50 rounded-2xl shadow-lg p-8 hover:scale-105 transition duration-300"
            >

              <div className="flex justify-center">
                <Building2
                  size={60}
                  className="text-blue-600"
                />
              </div>

              <h3 className="text-2xl font-bold text-center mt-5">
                {t("ngoPortal")}
              </h3>

              <p className="text-center mt-3 text-gray-600">
                {t("ngoPortalDesc")}
              </p>

            </Link>



            {/* DELIVERY AGENT */}

            <Link
              to="/agent-auth"
              className="bg-orange-50 rounded-2xl shadow-lg p-8 hover:scale-105 transition duration-300"
            >

              <div className="flex justify-center">
                <Truck
                  size={60}
                  className="text-orange-600"
                />
              </div>

              <h3 className="text-2xl font-bold text-center mt-5">
                {t("deliveryAgent")}
              </h3>

              <p className="text-center mt-3 text-gray-600">
                {t("deliveryAgentDesc")}
              </p>

            </Link>



            {/* ADMIN */}

            <Link
              to="/admin-login"
              className="bg-purple-50 rounded-2xl shadow-lg p-8 hover:scale-105 transition duration-300"
            >

              <div className="flex justify-center">
                <Brain
                  size={60}
                  className="text-purple-600"
                />
              </div>

              <h3 className="text-2xl font-bold text-center mt-5">
                {t("admin")}
              </h3>

              <p className="text-center mt-3 text-gray-600">
                {t("adminPortalDesc")}
              </p>

            </Link>

          </div>

        </div>

      </section>
            {/* ================= FEATURES ================= */}

      <section className="py-20">

        <div
          className="
          max-w-6xl
          mx-auto
          px-10
          "
        >

          <h2
            className="
            text-4xl
            font-bold
            text-center
            text-green-700
            "
          >
            {t("featuresTitle")}
          </h2>

          <div
            className="
            mt-12
            grid
            md:grid-cols-2
            lg:grid-cols-4
            gap-8
            "
          >

            {

              features.map((feature, index) => (

                <motion.div

                  key={index}

                  whileHover={{
                    scale: 1.05
                  }}

                  className="
                  bg-white
                  rounded-2xl
                  shadow
                  p-6
                  text-center
                  "

                >

                  <div
                    className="
                    text-green-600
                    flex
                    justify-center
                    mb-4
                    "
                  >
                    {feature.icon}
                  </div>

                  <h3
                    className="
                    text-xl
                    font-bold
                    "
                  >
                    {feature.title}
                  </h3>

                  <p
                    className="
                    mt-3
                    text-gray-600
                    "
                  >
                    {feature.desc}
                  </p>

                </motion.div>

              ))

            }

          </div>

        </div>

      </section>



      {/* ================= HOW IT WORKS ================= */}

      <section
        className="
        bg-green-100
        py-20
        "
      >

        <div
          className="
          max-w-6xl
          mx-auto
          px-10
          "
        >

          <h2
            className="
            text-4xl
            font-bold
            text-center
            text-green-700
            "
          >
            {t("howWorks")}
          </h2>

          <div
            className="
            mt-12
            grid
            md:grid-cols-3
            gap-8
            "
          >

            {

              steps.map((step, index) => (

                <div

                  key={index}

                  className="
                  bg-white
                  rounded-xl
                  shadow
                  p-8
                  text-center
                  "

                >

                  <div
                    className="
                    text-4xl
                    font-bold
                    text-green-600
                    "
                  >
                    {step.number}
                  </div>

                  <h3
                    className="
                    text-xl
                    font-bold
                    mt-4
                    "
                  >
                    {step.title}
                  </h3>

                  <p
                    className="
                    mt-3
                    text-gray-600
                    "
                  >
                    {step.desc}
                  </p>

                </div>

              ))

            }

          </div>

        </div>

      </section>
            {/* ================= CTA ================= */}

      <section
        className="
        py-20
        bg-green-700
        text-white
        text-center
        "
      >

        <h2
          className="
          text-4xl
          font-bold
          "
        >
          {t("ctaTitle")}
        </h2>

        <p
          className="
          mt-4
          text-green-100
          text-lg
          "
        >
          {t("ctaDescription")}
        </p>

        <Link

          to="/donor-auth"

          className="
          inline-block
          mt-8
          bg-white
          text-green-700
          px-8
          py-3
          rounded-xl
          font-bold
          hover:bg-gray-100
          transition
          "

        >

          {t("donateNow")}

        </Link>

      </section>



      {/* ================= FOOTER ================= */}

      <footer
        className="
        bg-gray-900
        text-white
        py-6
        text-center
        "
      >

        <p>
          © 2026 {t("appName")}
        </p>

      </footer>

    </div>

  );

}
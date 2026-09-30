import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";

import {
  ScanSearch,
  HandHeart,
  Truck,
  BarChart3
} from "lucide-react";

export default function Features() {

  const { t } = useTranslation();

  const features = [

    {
      icon: ScanSearch,
      title: t("feature1Title"),
      description: t("feature1Desc")
    },

    {
      icon: HandHeart,
      title: t("feature2Title"),
      description: t("feature2Desc")
    },

    {
      icon: Truck,
      title: t("feature3Title"),
      description: t("feature3Desc")
    },

    {
      icon: BarChart3,
      title: t("feature4Title"),
      description: t("feature4Desc")
    }

  ];

  return (

    <section
      className="
      py-20
      bg-gray-50
    "
    >

      <div
        className="
        max-w-6xl
        mx-auto
        px-10
      "
      >

        {/* Heading */}

        <motion.div

          initial={{
            opacity: 0,
            y: 30
          }}

          whileInView={{
            opacity: 1,
            y: 0
          }}

          transition={{
            duration: 0.6
          }}

          className="text-center"

        >

          <h2
            className="
            text-4xl
            font-bold
            text-gray-900
          "
          >

            {t("featuresHeading")}

          </h2>

          <p
            className="
            mt-4
            text-gray-600
            text-lg
          "
          >

            {t("featuresSubtitle")}

          </p>

        </motion.div>

        {/* Cards */}

        <div
          className="
          grid
          md:grid-cols-4
          gap-8
          mt-12
        "
        >

          {features.map((feature, index) => {

            const Icon = feature.icon;

            return (

              <motion.div

                key={index}

                initial={{
                  opacity: 0,
                  y: 40
                }}

                whileInView={{
                  opacity: 1,
                  y: 0
                }}

                transition={{
                  duration: 0.5,
                  delay: index * 0.15
                }}

                whileHover={{
                  y: -8
                }}

                className="
                bg-white
                rounded-3xl
                p-8
                shadow-sm
                hover:shadow-xl
                transition
              "

              >

                <div
                  className="
                  w-14
                  h-14
                  rounded-2xl
                  bg-green-100
                  flex
                  items-center
                  justify-center
                  mb-6
                "
                >

                  <Icon
                    size={30}
                    className="text-green-600"
                  />

                </div>

                <h3
                  className="
                  text-xl
                  font-semibold
                  text-gray-900
                "
                >

                  {feature.title}

                </h3>

                <p
                  className="
                  mt-3
                  text-gray-600
                  leading-relaxed
                "
                >

                  {feature.description}

                </p>

              </motion.div>

            );

          })}

        </div>

      </div>

    </section>

  );

}
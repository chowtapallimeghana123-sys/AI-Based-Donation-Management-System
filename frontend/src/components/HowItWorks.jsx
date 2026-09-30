import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";

import {
  Camera,
  BrainCircuit,
  Building2,
  Truck
} from "lucide-react";

export default function HowItWorks() {

  const { t } = useTranslation();

  const steps = [

    {
      number: "01",
      icon: Camera,
      title: t("step1Title"),
      description: t("step1Desc")
    },

    {
      number: "02",
      icon: BrainCircuit,
      title: t("step2Title"),
      description: t("step2Desc")
    },

    {
      number: "03",
      icon: Building2,
      title: t("step3Title"),
      description: t("step3Desc")
    },

    {
      number: "04",
      icon: Truck,
      title: t("step4Title"),
      description: t("step4Desc")
    }

  ];

  return (

    <section className="py-20 bg-white">

      <div className="max-w-6xl mx-auto px-10">

        {/* Heading */}

        <motion.div

          initial={{ opacity: 0, y: 30 }}

          whileInView={{ opacity: 1, y: 0 }}

          transition={{ duration: 0.6 }}

          className="text-center"

        >

          <h2 className="text-4xl font-bold text-gray-900">

            {t("howWorksHeading")}

          </h2>

          <p className="mt-4 text-gray-600 text-lg">

            {t("howWorksSubtitle")}

          </p>

        </motion.div>

        {/* Steps */}

        <div
          className="
          mt-14
          grid
          md:grid-cols-4
          gap-8
          relative
        "
        >

          {steps.map((step, index) => {

            const Icon = step.icon;

            return (

              <motion.div

                key={index}

                initial={{ opacity: 0, y: 50 }}

                whileInView={{ opacity: 1, y: 0 }}

                transition={{
                  duration: 0.5,
                  delay: index * 0.2
                }}

                className="
                relative
                bg-gray-50
                rounded-3xl
                p-8
                text-center
                hover:shadow-xl
                transition
                "

              >

                {/* Number */}

                <div
                  className="
                  absolute
                  -top-5
                  left-1/2
                  -translate-x-1/2
                  w-12
                  h-12
                  rounded-full
                  bg-green-600
                  text-white
                  flex
                  items-center
                  justify-center
                  font-bold
                  "
                >

                  {step.number}

                </div>

                <div className="mt-8 flex justify-center">

                  <div
                    className="
                    w-16
                    h-16
                    rounded-2xl
                    bg-green-100
                    flex
                    items-center
                    justify-center
                    "
                  >

                    <Icon
                      size={32}
                      className="text-green-600"
                    />

                  </div>

                </div>

                <h3 className="mt-6 text-xl font-semibold text-gray-900">

                  {step.title}

                </h3>

                <p className="mt-3 text-gray-600 leading-relaxed">

                  {step.description}

                </p>

              </motion.div>

            );

          })}

        </div>

      </div>

    </section>

  );

}

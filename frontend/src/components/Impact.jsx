import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";

export default function Impact() {

  const { t } = useTranslation();

  const stats = [
    {
      number: "10K+",
      title: t("impactStat1")
    },
    {
      number: "500+",
      title: t("impactStat2")
    },
    {
      number: "50K+",
      title: t("impactStat3")
    },
    {
      number: "25+",
      title: t("impactStat4")
    }
  ];

  return (

    <section
      className="
      py-20
      bg-white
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
          text-center
          text-4xl
          font-bold
          text-gray-900
        "
        >

          {t("ourImpact")}

        </h2>

        <p
          className="
          text-center
          text-gray-600
          mt-4
        "
        >

          {t("impactSubtitle")}

        </p>

        <div
          className="
          grid
          md:grid-cols-4
          gap-8
          mt-12
        "
        >

          {
            stats.map((item, index) => (

              <motion.div

                key={index}

                initial={{
                  opacity: 0,
                  y: 30
                }}

                whileInView={{
                  opacity: 1,
                  y: 0
                }}

                transition={{
                  delay: index * 0.15
                }}

                className="
                bg-green-50
                rounded-3xl
                p-8
                text-center
              "

              >

                <h3
                  className="
                  text-4xl
                  font-bold
                  text-green-600
                "
                >

                  {item.number}

                </h3>

                <p
                  className="
                  mt-3
                  text-gray-600
                  font-medium
                "
                >

                  {item.title}

                </p>

              </motion.div>

            ))
          }

        </div>

      </div>

    </section>

  );

}
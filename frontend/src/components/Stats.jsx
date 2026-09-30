import { useTranslation } from "react-i18next";

function Stats() {

  const { t } = useTranslation();

  return (

    <section className="stats-section">

      <h2>
        {t("ourImpact")}
      </h2>


      <div className="stats-container">


        <div className="stat-card">

          <div className="stat-icon">
            📦
          </div>

          <h3>
            2,500+
          </h3>

          <p>
            {t("donationItemsProcessed")}
          </p>

        </div>



        <div className="stat-card">

          <div className="stat-icon">
            🏢
          </div>

          <h3>
            150+
          </h3>

          <p>
            {t("verifiedNGOPartners")}
          </p>

        </div>



        <div className="stat-card">

          <div className="stat-icon">
            🎯
          </div>

          <h3>
            95%
          </h3>

          <p>
            {t("aiDetectionAccuracy")}
          </p>

        </div>


      </div>


    </section>

  );

}

export default Stats;
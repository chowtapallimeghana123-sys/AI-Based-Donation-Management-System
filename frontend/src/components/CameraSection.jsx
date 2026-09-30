import React, {
  useRef,
  useState,
  useEffect
} from "react";

import Webcam from "react-webcam";
import { useTranslation } from "react-i18next";

import DonationCart from "./DonationCart";
import Stats from "./Stats";

import { detectObjects } from "../api/api";

export default function CameraSection({

  refreshDonations

}) {

  const { t } = useTranslation();

  const webcamRef = useRef(null);

  const imageRef = useRef(null);

  const canvasRef = useRef(null);

  const [cameraOn, setCameraOn] = useState(false);

  const [selectedFile, setSelectedFile] = useState(null);

  const [preview, setPreview] = useState(null);

  const [loading, setLoading] = useState(false);

  const [detections, setDetections] = useState([]);

  const [rejected, setRejected] = useState([]);

  const [boxes, setBoxes] = useState({

    accepted: [],

    rejected: []

  });

  // ==============================
  // WEBCAM SETTINGS
  // ==============================

  const videoConstraints = {

    width: 1280,

    height: 720,

    facingMode: "user"

  };

  // ==============================
  // DRAW AI BOXES
  // ==============================

  useEffect(() => {

    if (!preview)
      return;

    const image = imageRef.current;

    const canvas = canvasRef.current;

    if (!image || !canvas)
      return;

    const drawBoxes = () => {

      if (
        image.naturalWidth === 0 ||
        image.naturalHeight === 0
      )
        return;

      canvas.width = image.clientWidth;

      canvas.height = image.clientHeight;

      const ctx = canvas.getContext("2d");

      ctx.clearRect(
        0,
        0,
        canvas.width,
        canvas.height
      );

      const scaleX =
        image.clientWidth /
        image.naturalWidth;

      const scaleY =
        image.clientHeight /
        image.naturalHeight;

      boxes.accepted.forEach(item => {

        if (!item.box)
          return;

        const [
          x1,
          y1,
          x2,
          y2
        ] = item.box;

        ctx.strokeStyle = "lime";
        ctx.lineWidth = 4;

        ctx.strokeRect(
          x1 * scaleX,
          y1 * scaleY,
          (x2 - x1) * scaleX,
          (y2 - y1) * scaleY
        );

        ctx.fillStyle = "lime";
        ctx.font = "18px Arial";

        ctx.fillText(
          `${item.item} ${Math.round(item.confidence * 100)}%`,
          x1 * scaleX,
          y1 * scaleY - 10
        );

      });

      boxes.rejected.forEach(item => {

        if (!item.box)
          return;

        const [
          x1,
          y1,
          x2,
          y2
        ] = item.box;

        ctx.strokeStyle = "red";
        ctx.lineWidth = 4;

        ctx.strokeRect(
          x1 * scaleX,
          y1 * scaleY,
          (x2 - x1) * scaleX,
          (y2 - y1) * scaleY
        );

        ctx.fillStyle = "red";
        ctx.font = "18px Arial";

        ctx.fillText(
          `${item.item} ${Math.round(item.confidence * 100)}%`,
          x1 * scaleX,
          y1 * scaleY - 10
        );

      });

    };

    image.onload = drawBoxes;

    if (image.complete)
      drawBoxes();

  }, [preview, boxes]);

  // ==============================
  // IMAGE UPLOAD
  // ==============================

  const handleFile = (e) => {

    const file = e.target.files[0];

    if (!file)
      return;

    setSelectedFile(file);

    setPreview(
      URL.createObjectURL(file)
    );

    setDetections([]);

    setRejected([]);

    setBoxes({

      accepted: [],

      rejected: []

    });

  };

  // ==============================
  // START CAMERA
  // ==============================

  const startCamera = () => {

    setCameraOn(true);

    setPreview(null);

    setSelectedFile(null);

    setDetections([]);

    setRejected([]);

    setBoxes({

      accepted: [],

      rejected: []

    });

  };

  // ==============================
  // STOP CAMERA
  // ==============================

  const stopCamera = () => {

    setCameraOn(false);

  };
    // ==============================
  // CAPTURE IMAGE
  // ==============================

  const captureImage = async () => {

    if (!webcamRef.current)
      return;

    const screenshot =
      webcamRef.current.getScreenshot();

    if (!screenshot) {

      alert(
        t("cameraError")
      );

      return;

    }

    const blob =
      await fetch(screenshot)
        .then(response => response.blob());

    console.log(
      "CAPTURE IMAGE SIZE:",
      blob.size
    );

    const file =
      new File(
        [blob],
        "camera_capture.jpg",
        {
          type: "image/jpeg"
        }
      );

    console.log(
      "CAPTURED FILE:",
      file
    );

    setSelectedFile(file);

    setPreview(screenshot);

    setCameraOn(false);

  };

  // ==============================
  // FORMAT AI ITEMS
  // ==============================

  const formatItems = (items) => {

    console.log(
      "RAW AI ITEMS:",
      items
    );

    return items

      .filter(
        item =>
          Number(item.confidence) >= 0.50
      )

      .map(
        (item, index) => ({

          id:
            Date.now() + index,

          name:
            item.item || t("unknownItem"),

          item:
            item.item,

          confidence:
            Number(item.confidence),

          quantity:
            item.quantity || 1,

          condition:
            t("good"),

          box:
            item.box || []

        })
      );

  };

  // ==============================
  // DETECT DONATION
  // ==============================

  const handleDetect = async () => {

    if (!selectedFile) {

      alert(
        t("imageRequired")
      );

      return;

    }

    try {

      setLoading(true);

      setDetections([]);

      setRejected([]);

      console.log(
        "SENDING IMAGE:",
        selectedFile
      );

      const result =
        await detectObjects(
          selectedFile
        );

      console.log(
        "AI RESPONSE:",
        result
      );

      const items =
        formatItems(
          result.detections || []
        );

      setDetections(items);

      const filteredRejected =

        (result.rejected || [])

          .filter(
            reject =>

              !items.some(
                item =>

                  item.item.toLowerCase() ===
                  reject.item.toLowerCase()
              )
          );

      setRejected(
        filteredRejected
      );

      setBoxes({

        accepted:

          items.map(
            item => ({

              item:
                item.item,

              confidence:
                item.confidence,

              box:
                item.box

            })
          ),

        rejected:

          filteredRejected.map(
            item => ({

              item:
                item.item,

              confidence:
                item.confidence,

              box:
                item.box

            })
          )

      });

    }

    catch (error) {

      console.error(
        "Detection Error:",
        error
      );

      alert(
        t("aiDetectionFailed")
      );

    }

    finally {

      setLoading(false);

    }

  };

  return (

    <section className="py-10">

      <div className="max-w-6xl mx-auto">

        <div className="grid md:grid-cols-2 gap-8">
                    {/* ============================
                CAMERA SECTION
          ============================ */}

          <div
            className="
            bg-gray-50
            rounded-3xl
            p-6
            shadow
            "
          >
            <h2
              className="
              text-2xl
              font-bold
              mb-5
              "
            >
              {t("aiDonationScanner")}
            </h2>

            <div
              className="
              relative
              w-full
              "
            >
              {
                cameraOn ?

                  <Webcam
                    ref={webcamRef}
                    audio={false}
                    screenshotFormat="image/jpeg"
                    screenshotQuality={1}
                    forceScreenshotSourceSize={true}
                    videoConstraints={videoConstraints}
                    className="
                    rounded-xl
                    w-full
                    "
                  />

                  :

                  preview ?

                    <>

                      <img
                        ref={imageRef}
                        src={preview}
                        alt={t("capturedImage")}
                        className="
                        rounded-xl
                        w-full
                        "
                      />

                      <canvas
                        ref={canvasRef}
                        className="
                        absolute
                        top-0
                        left-0
                        w-full
                        h-full
                        pointer-events-none
                        "
                      />

                    </>

                    :

                    <div
                      className="
                      h-64
                      bg-white
                      rounded-xl
                      flex
                      items-center
                      justify-center
                      text-5xl
                      "
                    >
                      📦
                    </div>
              }
            </div>

            <input
              type="file"
              accept="image/*"
              onChange={handleFile}
              className="mt-5"
            />

            <div
              className="
              flex
              gap-3
              mt-5
              "
            >
              {
                !cameraOn &&

                <button
                  onClick={startCamera}
                  className="
                  bg-blue-600
                  text-white
                  px-5
                  py-2
                  rounded-xl
                  "
                >
                  {t("startCamera")}
                </button>
              }

              {
                cameraOn &&

                <>
                  <button
                    onClick={captureImage}
                    className="
                    bg-green-600
                    text-white
                    px-5
                    py-2
                    rounded-xl
                    "
                  >
                    {t("capture")}
                  </button>

                  <button
                    onClick={stopCamera}
                    className="
                    bg-red-600
                    text-white
                    px-5
                    py-2
                    rounded-xl
                    "
                  >
                    {t("stop")}
                  </button>
                </>
              }
            </div>

            <button
              onClick={handleDetect}
              disabled={loading}
              className="
              mt-6
              w-full
              bg-purple-600
              text-white
              py-3
              rounded-xl
              font-bold
              "
            >
              {
                loading
                  ? t("detecting")
                  : t("detectDonation")
              }
            </button>

          </div>
                    {/* ============================
                RESULT SECTION
          ============================ */}

          <div
            className="
            bg-white
            rounded-3xl
            shadow
            p-6
            "
          >

            <h2
              className="
              text-2xl
              font-bold
              mb-5
              "
            >
              {t("detectionResults")}
            </h2>

            {
              detections.length > 0 &&

              <DonationCart
                items={detections}
                setItems={setDetections}
                refreshDonations={refreshDonations}
              />
            }

            {
              detections.length === 0 &&

              <p
                className="
                text-gray-500
                "
              >
                {t("noItemsDetected")}
              </p>
            }

            {
              rejected.length > 0 &&

              <div
                className="
                mt-6
                bg-red-50
                p-4
                rounded-xl
                "
              >

                <h3
                  className="
                  text-red-600
                  font-bold
                  "
                >
                  ❌ {t("cannotDonate")}
                </h3>

                {

                  rejected.map((item, index) => (

                    <div
                      key={index}
                      className="
                      text-red-700
                      mt-2
                      "
                    >

                      {item.item}

                      {" - "}

                      {item.message}

                    </div>

                  ))

                }

              </div>

            }

          </div>

        </div>

        <Stats />

      </div>

    </section>

  );

}
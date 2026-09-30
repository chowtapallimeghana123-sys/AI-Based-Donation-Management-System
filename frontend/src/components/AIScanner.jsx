import { useRef, useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";

import {
  Camera,
  Upload,
  Square,
  ScanLine
} from "lucide-react";

export default function AIScanner({ setItems }) {

  const { t } = useTranslation();

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const scanInterval = useRef(null);

  const [stream, setStream] = useState(null);

  const [detections, setDetections] = useState([]);

  const [rejected, setRejected] = useState([]);

  const [donationStatus, setDonationStatus] = useState("");

  const [loading, setLoading] = useState(false);

  const BOX_COLORS = {

    accepted: "#00ff66",

    rejected: "#ff3333"

  };

  useEffect(() => {

    return () => {

      if (stream) {

        stream.getTracks()
          .forEach(track => track.stop());

      }

      if (scanInterval.current) {

        clearInterval(scanInterval.current);

      }

    };

  }, [stream]);



  // ================= START CAMERA =================

  const startCamera = async () => {

    try {

      if (stream) {

        stream.getTracks()
          .forEach(track => track.stop());

      }

      const mediaStream =
        await navigator.mediaDevices.getUserMedia({

          video: {

            width: {
              ideal: 1280
            },

            height: {
              ideal: 720
            },

            facingMode: "environment"

          }

        });

      setStream(mediaStream);

      if (videoRef.current) {

        videoRef.current.srcObject =
          mediaStream;

        await videoRef.current.play();

      }

      clearCanvas();

      // AUTO SCAN EVERY 2 SECONDS

      scanInterval.current =
        setInterval(() => {

          captureImage();

        }, 2000);

    }

    catch (error) {

      console.log(error);

      alert(
        t("cameraPermissionDenied")
      );

    }

  };
  // ================= STOP CAMERA =================

const stopCamera = () => {

  if (stream) {

    stream.getTracks()
      .forEach(track => track.stop());

  }

  if (videoRef.current) {

    videoRef.current.pause();

    videoRef.current.srcObject = null;

  }

  if (scanInterval.current) {

    clearInterval(scanInterval.current);

  }

  setStream(null);

  clearCanvas();

};


// ================= CLEAR CANVAS =================

const clearCanvas = () => {

  if (canvasRef.current) {

    const ctx =
      canvasRef.current.getContext("2d");

    ctx.clearRect(
      0,
      0,
      canvasRef.current.width,
      canvasRef.current.height
    );

  }

};


// ================= CAPTURE IMAGE =================

const captureImage = () => {

  if (!videoRef.current || !stream) {

    return;

  }

  const video =
    videoRef.current;

  const canvas =
    document.createElement("canvas");

  canvas.width =
    video.videoWidth;

  canvas.height =
    video.videoHeight;

  const ctx =
    canvas.getContext("2d");

  ctx.drawImage(

    video,

    0,

    0,

    canvas.width,

    canvas.height

  );

  canvas.toBlob(

    (blob) => {

      if (!blob) return;

      const file =
        new File(

          [blob],

          "donation.jpg",

          {
            type: "image/jpeg"
          }

        );

      detectItem(file);

    },

    "image/jpeg",

    1.0

  );

};
// ================= DRAW BOXES =================

const drawBoxes = (accepted, rejected) => {

  const canvas = canvasRef.current;
  const video = videoRef.current;


  if (!canvas || !video)
    return;


  canvas.width =
    video.clientWidth;


  canvas.height =
    video.clientHeight;


  const ctx =
    canvas.getContext("2d");


  ctx.clearRect(
    0,
    0,
    canvas.width,
    canvas.height
  );



  const scaleX =
    video.clientWidth /
    video.videoWidth;


  const scaleY =
    video.clientHeight /
    video.videoHeight;



  [
    ...accepted.map(
      item => ({
        ...item,
        type:"accepted"
      })
    ),

    ...rejected.map(
      item => ({
        ...item,
        type:"rejected"
      })
    )

  ].forEach(item=>{


    if(!item.box)
      return;



    const [
      x1,
      y1,
      x2,
      y2
    ] = item.box;



    const color =
      item.type==="accepted"
      ?
      BOX_COLORS.accepted
      :
      BOX_COLORS.rejected;



    ctx.strokeStyle=color;

    ctx.lineWidth=4;



    ctx.strokeRect(

      x1 * scaleX,

      y1 * scaleY,

      (x2-x1) * scaleX,

      (y2-y1) * scaleY

    );



    ctx.fillStyle=color;

    ctx.font="20px Arial";



    ctx.fillText(

      `${item.item} ${Math.round(item.confidence*100)}%`,

      x1 * scaleX,

      (y1 * scaleY)-10

    );


  });


};





// ================= AI DETECTION =================


const detectItem = async(file)=>{


  setLoading(true);



  const formData =
    new FormData();



  formData.append(
    "file",
    file
  );



  try{


    const response =
      await fetch(

         "http://10.186.66.19:8000/ai/detect",

        {

          method:"POST",

          body:formData

        }

      );



    const data =
      await response.json();



    console.log(data);



    const accepted =
      data.detections || [];



    const rejectedItems =
      data.rejected || [];




    setDetections(
      accepted
    );


    setRejected(
      rejectedItems
    );



    drawBoxes(

      accepted,

      rejectedItems

    );





    if(accepted.length>0){


      setDonationStatus(
        t("donationDetected")
      );


    }


    else if(rejectedItems.length>0){


      setDonationStatus(
        t("invalidObject")
      );


    }


    else{


      setDonationStatus(
        t("noItemDetected")
      );


    }





    setItems(


      accepted.map(item=>(


        {

          name:item.item,

          quantity:1,

          confidence:item.confidence,

          condition:"Good"

        }


      ))


    );



  }


  catch(error){


    console.log(error);


    setDonationStatus(
      t("aiServerError")
    );


  }



  setLoading(false);


};





// ================= RETURN UI =================


return(

<section className="py-20 bg-green-50">


<div className="max-w-6xl mx-auto px-10">



<motion.div

initial={{
opacity:0,
y:30
}}

whileInView={{
opacity:1,
y:0
}}

className="text-center"

>


<h2 className="text-4xl font-bold">

{t("aiScannerTitle")}

</h2>



<p className="mt-4 text-gray-600">

{t("aiScannerDescription")}

</p>


</motion.div>





<div className="mt-12 grid md:grid-cols-2 gap-10">



<div className="bg-black rounded-3xl overflow-hidden">



<div className="relative">


<video

ref={videoRef}

autoPlay

playsInline

muted

className="w-full h-[430px] object-cover"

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


</div>
<div className="flex justify-center gap-4 p-5">


<button

onClick={startCamera}

className="
bg-blue-600
text-white
px-6
py-3
rounded-xl
flex
gap-2
items-center
"

>

<Camera size={20}/>

{t("startCamera")}

</button>





<button

onClick={captureImage}

disabled={loading}

className="
bg-green-600
text-white
px-6
py-3
rounded-xl
flex
gap-2
items-center
"

>

<Upload size={20}/>


{

loading

?

t("scanning")

:

t("capture")

}


</button>





<button

onClick={stopCamera}

className="
bg-red-600
text-white
px-6
py-3
rounded-xl
flex
gap-2
items-center
"

>

<Square size={20}/>

{t("stop")}

</button>



</div>


</div>






<div className="space-y-6">



{

donationStatus &&


<div className="
bg-white
rounded-3xl
p-6
shadow
text-center
text-xl
font-bold
">

{donationStatus}

</div>


}





<div className="
bg-white
rounded-3xl
p-8
shadow
">



<div className="
flex
gap-3
items-center
mb-5
">


<ScanLine className="text-green-600"/>



<h2 className="text-2xl font-bold">

{t("detectedItems")}

</h2>



</div>





{

detections.length===0


?


<p className="text-gray-500">

{t("noDonationItems")}

</p>


:


detections.map((item,index)=>(


<div

key={index}

className="
bg-green-50
p-4
rounded-xl
mt-3
"

>


<b>

{item.item}

</b>



<p>

{t("confidence")}:

{Math.round(item.confidence*100)}%

</p>



</div>


))


}



</div>







{

rejected.length>0 &&



<div className="
bg-red-50
p-6
rounded-3xl
">



<h2 className="
text-xl
font-bold
text-red-600
">

{t("cannotDonate")}

</h2>





{

rejected.map((item,index)=>(


<div

key={index}

className="
mt-3
bg-white
p-3
rounded-xl
"


>


<b>

{item.item}

</b>



<p>

{

item.message ||

t("rejectedObject")

}

</p>



</div>


))


}



</div>


}





</div>



</div>



</div>



</section>


);


}
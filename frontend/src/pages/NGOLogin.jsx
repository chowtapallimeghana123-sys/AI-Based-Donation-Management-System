import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function NGOLogin() {

  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");


  const handleLogin = async (e) => {
    e.preventDefault();

    setError("");

    if (!email || !password) {
      setError("Please enter email and password");
      return;
    }


    try {

      setLoading(true);


      const response = await fetch(
        "http://127.0.0.1:8000/ngo/login",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            email: email,
            password: password,
          }),
        }
      );


      const data = await response.json();


      if (!response.ok) {

        setError(data.detail || "Login failed");
        return;

      }


      // Save NGO details for dashboard use
      localStorage.setItem(
        "ngo",
        JSON.stringify(data)
      );


      // Navigate after successful login
      navigate("/ngo-dashboard");


    } catch (error) {

      setError(
        "Server error. Please try again."
      );

    } finally {

      setLoading(false);

    }

  };


  return (

    <div className="min-h-screen bg-green-50 flex justify-center items-center">


      <div className="bg-white shadow-xl rounded-2xl p-10 w-[420px]">


        <h1 className="text-3xl font-bold text-center text-green-700">
          NGO Login
        </h1>


        <p className="text-center text-gray-500 mt-2 mb-8">
          Login to manage donation requests
        </p>



        {error && (

          <div className="bg-red-100 text-red-700 p-3 rounded-lg mb-5 text-center">
            {error}
          </div>

        )}



        <form 
          onSubmit={handleLogin}
          className="space-y-5"
        >


          <div>

            <label className="font-semibold">
              Email
            </label>


            <input

              type="email"

              className="w-full border rounded-lg p-3 mt-2"

              placeholder="Enter NGO Email"

              value={email}

              onChange={(e)=>setEmail(e.target.value)}

            />

          </div>




          <div>

            <label className="font-semibold">
              Password
            </label>


            <input

              type="password"

              className="w-full border rounded-lg p-3 mt-2"

              placeholder="Enter Password"

              value={password}

              onChange={(e)=>setPassword(e.target.value)}

            />

          </div>




          <button

            disabled={loading}

            className="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 disabled:bg-gray-400"

          >

            {loading ? "Logging in..." : "Login"}

          </button>



        </form>


      </div>


    </div>

  );

}
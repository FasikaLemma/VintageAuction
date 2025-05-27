import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export const Register = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    fname: "",
    lname: "",
    email: "",
    password: "",
    confirmPassword: "",
    phone: "",
    dob: "",
    gender: "",
    address: "",
    profilePicture: null,
    profilePicturePreview: null,
    agreeToTerms: false,
  });

  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked, files } = e.target;
  
    if (type === "file") {
      const file = files[0];
      setFormData({
        ...formData,
        profilePicture: file,
        profilePicturePreview: URL.createObjectURL(file),
      });
    } else {
      setFormData({
        ...formData,
        [name]: type === "checkbox" ? checked : value,
      });
    }
  };
  
  useEffect(() => {
  return () => {
    if (formData.profilePicturePreview) {
      URL.revokeObjectURL(formData.profilePicturePreview);
    }
  };
}, [formData.profilePicturePreview]);

  const handleSubmit = async (e) => {
  e.preventDefault();

  if (!formData.name || !formData.email || !formData.password || !formData.confirmPassword) {
    alert("Please fill in all required fields.");
    return;
  }

  if (formData.password !== formData.confirmPassword) {
    alert("Passwords do not match!");
    return;
  }

  try {
    const formDataToSend = new FormData();
    formDataToSend.append("firstName", formData.fname);
    formDataToSend.append("lastName", formData.lname);  
    formDataToSend.append("username", formData.name);  
    formDataToSend.append("email", formData.email);
    formDataToSend.append("password", formData.password);
    formDataToSend.append("phone", formData.phone);
    formDataToSend.append("dob", formData.dob);
    formDataToSend.append("gender", formData.gender.toUpperCase());
    formDataToSend.append("address", formData.address);
    formDataToSend.append("agreeToTerms", formData.agreeToTerms);

    if (formData.profilePicture) {
      formDataToSend.append("profilePicture", formData.profilePicture);
    }

    const response = await fetch("http://localhost:8081/api/users/register", {
      method: "POST",
      body: formDataToSend,
    });

    let data;
    try {
      data = await response.json();
    } catch (jsonError) {
      throw new Error("Invalid JSON response from server");
    }

    console.log("API Response:", data);

if (data.status === "success") {
      setIsModalOpen(true);
    } else {
      alert("Registration failed: " + (data?.error || "Unknown error occurred."));
    }

  } catch (error) {
    console.error("Registration error:", error);
    alert("Something went wrong. Please try again.");
  }
};


  return (
    <div className="flex flex-col justify-center items-center min-h-screen bg-gradient-to-b from-[#4e3629] to-[#d2b48c] sticky overflow-hidden">
      <header className="fixed top-0 w-full bg-[#503e35] py-3 shadow-lg z-10">
        <nav className="flex justify-between items-center px-12 max-w-5xl mx-auto">
          <div className="text-white text-2xl font-bold">Vintage Auction</div>
          <ul className="flex space-x-5 text-white font-bold text-lg">
            <li><a href="/" className="hover:text-[#d2b48c]">Home</a></li>
          </ul>
        </nav>
      </header>

      <div className="bg-[#8b6c53] p-10 mt-20 rounded-2xl shadow-2xl text-center w-[800px]">
        <h1 className="text-[rgb(40,29,12)] text-2xl font-bold mb-8">REGISTER YOUR ACCOUNT</h1>
        {formData.profilePicturePreview && (
          <img src={formData.profilePicturePreview} alt="Profile Preview" className="mt-2 w-24 h-24 rounded-full mx-auto mb-3" />
        )}
        <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4 gap-y-2">
          <div className="flex flex-col space-y-4">
            <label className="text-left font-bold text-[rgb(40,29,12)]">First Name:</label>
            <input type="text" name="fname" value={formData.fname} onChange={handleChange} placeholder="Enter your First name" className="p-3 rounded-full shadow-md bg-white" required />
            <label className="text-left font-bold text-[rgb(40,29,12)]">Last Name:</label>
            <input type="text" name="lname" value={formData.lname} onChange={handleChange} placeholder="Enter your Lastname" className="p-3 rounded-full shadow-md bg-white" required />
            <label className="text-left font-bold text-[rgb(40,29,12)]">Username:</label>
            <input type="text" name="name" value={formData.name} onChange={handleChange} placeholder="Enter your Username" className="p-3 rounded-full shadow-md border-none bg-white" required />
            <label className="text-left font-bold text-[rgb(40,29,12)]">Email Address:</label>
            <input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="Enter your Email" className="p-3 rounded-full shadow-md border-none bg-white" required />
            <label className="text-left font-bold text-[rgb(40,29,12)]">Password:</label>
            <input type="password" name="password" value={formData.password} onChange={handleChange} placeholder="Enter your password" className="p-3 rounded-full shadow-md border-none bg-white" required />
            <label className="text-left font-bold text-[rgb(40,29,12)]">Confirm Password:</label>
            <input type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} placeholder="Confirm your password" className="p-3 rounded-full shadow-md border-none bg-white" required />
            <label className="text-left font-bold text-[rgb(40,29,12)]">Phone Number:</label>
            <input type="tel" name="phone" value={formData.phone} onChange={handleChange} placeholder="Enter your phone number" className="p-3 rounded-full shadow-md border-none bg-white" />
          </div>

          <div className="flex flex-col space-y-4">
            <label className="text-left font-bold text-[rgb(40,29,12)]">Profile Picture:</label>
            <input type="file" name="profilePicture" onChange={handleChange} className="p-3 rounded-full shadow-md border-none bg-white" />
            <label className="text-left font-bold text-[rgb(40,29,12)]">Date of Birth:</label>
            <input
  type="date"
  name="dob"
  value={formData.dob} 
  onChange={handleChange}
  className="p-3 rounded-full shadow-md border-none bg-white"
  required
/>
            <label className="text-left font-bold text-[rgb(40,29,12)]">Gender:</label>
            <select name="gender" value={formData.gender} onChange={handleChange} required className="p-3 rounded-full shadow-md border-none bg-white">
              <option value="">Select Gender</option>
              <option value="MALE">Male</option>
              <option value="FEMALE">Female</option>
            </select>
            <label className="text-left font-bold text-[rgb(40,29,12)]">Address:</label>
            <input type="text" name="address" value={formData.address} onChange={handleChange} placeholder="Enter your address" className="p-3 rounded-full shadow-md border-none bg-white" />
            <div className="flex items-center gap-2">
  <input
    type="checkbox"
    id="agreeToTerms"
    name="agreeToTerms"
    className="cursor-pointer w-4 h-4"
    checked={formData.agreeToTerms}
    onChange={handleChange}
  />
  <label htmlFor="agreeToTerms" className="text-[rgb(40,29,12)] cursor-pointer mt-4">
    I agree to the{" "}
    <a href="/terms" className="text-navy font-bold hover:underline">Terms and Conditions</a> and the{" "}
    <a href="/privacy" className="text-navy font-bold hover:underline">Privacy Policy</a>.
  </label>
</div>
          </div>

          <div className="col-span-2">
            <button type="submit" className="w-full p-3 bg-black text-white rounded-full font-bold cursor-pointer shadow-lg mt-5 mb-10 hover:bg-[rgb(158,121,90)]">
              REGISTER
            </button>
          </div>
        </form>
      </div>


      {isModalOpen && (
        <div className="fixed inset-0 flex justify-center items-center bg-black bg-opacity-50">
          <div className="bg-white p-5 rounded-lg text-center">
            <p className="text-lg font-bold">Registration Successful!</p>
            <button onClick={() => navigate("/login")} className="mt-3 bg-blue-500 text-white px-4 py-2 rounded">Go to Login</button>
          </div>
        </div>
      )}
<footer className="w-full bg-[#503e35] text-white text-center py-4 fixed bottom-0">
      <p>&copy; 2025 Vintage Auction. All rights reserved.</p>
    </footer>
    </div>

  );
};

export default Register;

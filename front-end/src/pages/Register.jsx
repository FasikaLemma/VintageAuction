import { Modal } from "antd";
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

  const [formErrors, setFormErrors] = useState({});
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isErrorModalOpen, setIsErrorModalOpen] = useState(false); // State for error modal
  const [errorMessage, setErrorMessage] = useState(""); // State to store error message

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

    setFormErrors((prev) => ({ ...prev, [name]: "" }));
  };

  useEffect(() => {
    return () => {
      if (formData.profilePicturePreview) {
        URL.revokeObjectURL(formData.profilePicturePreview);
      }
    };
  }, [formData.profilePicturePreview]);

  const validate = () => {
    const errors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*]).{8,}$/;
    const nameRegex = /^[A-Za-z]+$/;
    const phoneRegex = /^(0\d{9}|\+[\d]{12})$/;

    if (!formData.fname || !nameRegex.test(formData.fname)) {
      errors.fname = "First name must contain only letters.";
    }

    if (!formData.lname || !nameRegex.test(formData.lname)) {
      errors.lname = "Last name must contain only letters.";
    }

    if (!formData.name.trim()) {
      errors.name = "Username is required.";
    }

    if (!emailRegex.test(formData.email)) {
      errors.email = "Invalid email address.";
    }

    if (!passwordRegex.test(formData.password)) {
      errors.password = "Password must be at least 8 characters and include uppercase, lowercase, number, and special character.";
    }

    if (formData.password !== formData.confirmPassword) {
      errors.confirmPassword = "Passwords do not match.";
    }

    if (!phoneRegex.test(formData.phone)) {
      errors.phone = "Phone must start with 0 or + and have 10 or 13 digits respectively.";
    }

    if (!formData.dob) {
      errors.dob = "Date of birth is required.";
    } else {
      const birthYear = new Date(formData.dob).getFullYear();
      const currentYear = new Date().getFullYear();
      const age = currentYear - birthYear;
      if (age < 16 || age > 99) {
        errors.dob = "Age must be between 16 and 99.";
      }
    }

    if (!formData.gender) {
      errors.gender = "Gender is required.";
    }

    if (!formData.agreeToTerms) {
      errors.agreeToTerms = "You must agree to the terms.";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const showErrorModal = (message) => {
    setErrorMessage(message);
    setIsErrorModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) return;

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

      const data = await response.json();
      if (data.status === "success") {
        setIsModalOpen(true);
      } else {
        showErrorModal(data?.error || "Registration failed.");
      }
    } catch (error) {
      console.error("Registration error:", error);
      showErrorModal("Something went wrong. Please try again.");
    }
  };

  const ErrorMsg = ({ msg }) => (
    <p className="text-red-500 text-sm mt-1">{msg}</p>
  );


  return (
<div className="flex flex-col justify-center items-center min-h-screen bg-gradient-to-b from-[#4e3629] to-[#d2b48c] overflow-hidden pb-16"> {/* Added pb-16 for bottom padding */}      <header className="fixed top-0 w-full bg-[#503e35] py-3 shadow-lg z-10">
        <nav className="flex justify-between items-center px-12 max-w-5xl mx-auto">
          <div className="text-white text-2xl font-bold">Vintage Auction</div>
          <ul className="flex space-x-5 text-white font-bold text-lg">
            <li><a href="/" className="hover:text-[#d2b48c]">Home</a></li>
          </ul>
        </nav>
      </header>      
      <div className="bg-[#8b6c53] p-10 mt-20 rounded-2xl shadow-2xl text-center w-[800px] ">
        <h1 className="text-[rgb(40,29,12)] text-2xl font-bold mb-8">REGISTER YOUR ACCOUNT</h1>

        {formData.profilePicturePreview && (
          <img
            src={formData.profilePicturePreview}
            alt="Profile Preview"
            className="mt-2 w-24 h-24 rounded-full mx-auto mb-3"
          />
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4 gap-y-2 text-left">
          <div className="flex flex-col space-y-4 text-lg">
            <label>First Name:</label>
            <input type="text" name="fname" value={formData.fname} onChange={handleChange} className="p-3 rounded-full" />
            {formErrors.fname && <ErrorMsg msg={formErrors.fname} />}

            <label>Last Name:</label>
            <input type="text" name="lname" value={formData.lname} onChange={handleChange} className="p-3 rounded-full" />
            {formErrors.lname && <ErrorMsg msg={formErrors.lname} />}

            <label>Username:</label>
            <input type="text" name="name" value={formData.name} onChange={handleChange} className="p-3 rounded-full" />
            {formErrors.name && <ErrorMsg msg={formErrors.name} />}

            <label>Email:</label>
            <input type="email" name="email" value={formData.email} onChange={handleChange} className="p-3 rounded-full" />
            {formErrors.email && <ErrorMsg msg={formErrors.email} />}

            <label>Password:</label>
            <input type="password" name="password" value={formData.password} onChange={handleChange} className="p-3 rounded-full" />
            {formErrors.password && <ErrorMsg msg={formErrors.password} />}

            <label>Confirm Password:</label>
            <input type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} className="p-3 rounded-full" />
            {formErrors.confirmPassword && <ErrorMsg msg={formErrors.confirmPassword} />}

            <label>Phone Number:</label>
            <input type="tel" name="phone" value={formData.phone} onChange={handleChange} className="p-3 rounded-full" />
            {formErrors.phone && <ErrorMsg msg={formErrors.phone} />}
          </div>

          <div className="flex flex-col space-y-4 text-lg">
            <label>Profile Picture:</label>
            <input type="file" name="profilePicture" onChange={handleChange} className="p-3 rounded-full" />

            <label>Date of Birth:</label>
            <input type="date" name="dob" value={formData.dob} onChange={handleChange} className="p-3 rounded-full" />
            {formErrors.dob && <ErrorMsg msg={formErrors.dob} />}

            <label>Gender:</label>
            <select name="gender" value={formData.gender} onChange={handleChange} className="p-3 rounded-full">
              <option value="">Select Gender</option>
              <option value="MALE">Male</option>
              <option value="FEMALE">Female</option>
            </select>
            {formErrors.gender && <ErrorMsg msg={formErrors.gender} />}

            <label>Address:</label>
            <input type="text" name="address" value={formData.address} onChange={handleChange} className="p-3 rounded-full" />

            <div className="flex items-start gap-2 mt-3">
              <input
                type="checkbox"
                id="agreeToTerms"
                name="agreeToTerms"
                checked={formData.agreeToTerms}
                onChange={handleChange}
              />
              <label htmlFor="agreeToTerms" className="text-sm -mt-1">
                I agree to the <a href="/terms" className="underline">Terms</a> and <a href="/privacy" className="underline">Privacy</a>.
              </label>
            </div>
            {formErrors.agreeToTerms && <ErrorMsg msg={formErrors.agreeToTerms} />}
          </div>

          <div className="col-span-2">
            {formErrors.general && <ErrorMsg msg={formErrors.general} />}
            <button type="submit" className="w-full p-3 bg-black text-white rounded-full font-bold mt-5 hover:bg-brown-700">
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

      <Modal
        title="Registration Error"
        open={isErrorModalOpen}
        onOk={() => setIsErrorModalOpen(false)}
        onCancel={() => setIsErrorModalOpen(false)}
        okText="OK"
        cancelText="Close"
      >
        <p>{errorMessage}</p>
      </Modal>

      <footer className="w-full bg-[#503e35] text-white text-center py-4 fixed bottom-0">
        <p>&copy; 2025 Vintage Auction. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default Register;

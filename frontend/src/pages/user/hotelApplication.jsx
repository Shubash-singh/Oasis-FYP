import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { Building2, Upload, X, ArrowLeft, CheckCircle, Image as ImageIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { submitApplication } from "../../services/hotelApplicationService";
import { toast } from "react-toastify";

export default function HotelApplicationForm() {
    const [currentStep, setCurrentStep] = useState(1);
    const [imagePreview, setImagePreview] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [error, setError] = useState(null);

    // Get user data from Redux store
    const { user } = useSelector((state) => state.auth);
    const userData = {
        name: user?.name || "",
        email: user?.email || ""
    };

    const [formData, setFormData] = useState({
        // Owner Information (name and email fetched from user)
        phone: "",
        experience_years: "",

        // Hotel Information
        hotel_name: "",
        hotel_type: "Luxury",
        hotel_location: "",
        number_of_rooms: "",
        description: "",
        hotel_image: null,

        // Business Documentation
        business_license: "",
        tax_id: "",

        // Additional
        terms_accepted: false,
    });

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            // Validate file type
            if (!file.type.startsWith('image/')) {
                toast.error('Please select an image file');
                return;
            }

            // Validate file size (max 5MB)
            if (file.size > 5 * 1024 * 1024) {
                toast.error('Image size should be less than 5MB');
                return;
            }

            setFormData({ ...formData, hotel_image: file });

            // Create preview
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const removeImage = () => {
        setFormData({ ...formData, hotel_image: null });
        setImagePreview(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.terms_accepted) {
            toast.error("Please accept the terms and conditions to continue.");
            return;
        }

        if (!formData.hotel_image) {
            toast.error("Please upload a hotel image");
            return;
        }

        setIsSubmitting(true);
        setError(null);

        try {
            const result = await submitApplication(formData);

            if (result.success) {
                toast.success("Application submitted successfully!");
                setIsSubmitted(true);
            } else {
                toast.error(result.message || "Failed to submit application");
                setError(result.message);
            }
        } catch (error) {
            console.error("Application submission error:", error);
            const errorMessage = error.message || "Failed to submit application. Please try again.";
            toast.error(errorMessage);
            setError(errorMessage);
        } finally {
            setIsSubmitting(false);
        }
    };

    const nextStep = () => {
        if (currentStep < 3) setCurrentStep(currentStep + 1);
    };

    const prevStep = () => {
        if (currentStep > 1) setCurrentStep(currentStep - 1);
    };

    const validateStep = () => {
        if (currentStep === 1) {
            return userData.name && userData.email && formData.phone && formData.experience_years;
        }
        if (currentStep === 2) {
            return formData.hotel_name && formData.hotel_type && formData.hotel_location &&
                formData.number_of_rooms && formData.description;
        }
        if (currentStep === 3) {
            return formData.business_license && formData.tax_id;
        }
        return true;
    };

    // Success screen
    if (isSubmitted) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
                <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
                    <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                        <CheckCircle className="h-12 w-12 text-green-600" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-3">Application Submitted!</h2>
                    <p className="text-gray-600 mb-6">
                        Thank you for your application. Our team will review your submission and get back to you within 2-3 business days.
                    </p>
                    <div className="space-y-3">
                        <button
                            onClick={() => window.location.href = "/"}
                            className="w-full px-6 py-3 bg-[#C9A962] text-white rounded-lg hover:bg-[#B8984E] transition-colors font-medium"
                        >
                            Back to Home
                        </button>
                        <button
                            onClick={() => {
                                setIsSubmitted(false);
                                setCurrentStep(1);
                                setFormData({
                                    phone: "",
                                    experience_years: "",
                                    hotel_name: "",
                                    hotel_type: "Luxury",
                                    hotel_location: "",
                                    number_of_rooms: "",
                                    description: "",
                                    hotel_image: null,
                                    business_license: "",
                                    tax_id: "",
                                    terms_accepted: false,
                                });
                                setImagePreview(null);
                            }}
                            className="w-full px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
                        >
                            Submit Another Application
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
            {/* Header */}
            <header className="bg-white border-b border-gray-200 shadow-sm">
                <div className="max-w-4xl mx-auto px-6 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <button
                                onClick={() => window.location.href = "/"}
                                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                            >
                                <ArrowLeft className="h-5 w-5 text-gray-600" />
                            </button>
                            <div>
                                <h1 className="text-xl font-bold text-gray-800">
                                    Oasis <span className="text-[#C9A962]">Gateways</span>
                                </h1>
                                <p className="text-xs text-gray-500">Hotel Owner Application</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <Building2 className="h-5 w-5 text-[#C9A962]" />
                            <span className="text-sm font-medium text-gray-700">Step {currentStep} of 3</span>
                        </div>
                    </div>
                </div>
            </header>

            {/* Progress Bar */}
            <div className="bg-white border-b border-gray-200">
                <div className="max-w-4xl mx-auto px-6 py-4">
                    <div className="flex items-center justify-between">
                        {[1, 2, 3].map((step) => (
                            <div key={step} className="flex items-center flex-1">
                                <div className="flex items-center gap-3">
                                    <div
                                        className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-colors ${currentStep >= step
                                            ? "bg-[#C9A962] text-white"
                                            : "bg-gray-200 text-gray-500"
                                            }`}
                                    >
                                        {step}
                                    </div>
                                    <div>
                                        <p className={`text-sm font-medium ${currentStep >= step ? "text-gray-900" : "text-gray-500"}`}>
                                            {step === 1 && "Owner Info"}
                                            {step === 2 && "Hotel Details"}
                                            {step === 3 && "Documentation"}
                                        </p>
                                    </div>
                                </div>
                                {step < 3 && (
                                    <div
                                        className={`flex-1 h-1 mx-4 rounded transition-colors ${currentStep > step ? "bg-[#C9A962]" : "bg-gray-200"
                                            }`}
                                    />
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Form Content */}
            <div className="max-w-4xl mx-auto px-6 py-8">
                <div className="bg-white rounded-2xl shadow-xl p-8">
                    <form onSubmit={handleSubmit}>
                        {/* Step 1: Owner Information */}
                        {currentStep === 1 && (
                            <div className="space-y-6">
                                <div>
                                    <h3 className="text-2xl font-bold text-gray-900 mb-2">Owner Information</h3>
                                    <p className="text-gray-600">Tell us about yourself and your experience in the hospitality industry.</p>
                                </div>

                                <div className="space-y-5 mt-8">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <Label className="text-sm font-medium text-gray-700">Full Name</Label>
                                            <Input
                                                value={userData.name}
                                                readOnly
                                                disabled
                                                className="mt-1.5 bg-gray-100 border-gray-200 cursor-not-allowed"
                                            />
                                            <p className="text-xs text-gray-500 mt-1">From your account</p>
                                        </div>
                                        <div>
                                            <Label className="text-sm font-medium text-gray-700">Email Address</Label>
                                            <Input
                                                type="email"
                                                value={userData.email}
                                                readOnly
                                                disabled
                                                className="mt-1.5 bg-gray-100 border-gray-200 cursor-not-allowed"
                                            />
                                            <p className="text-xs text-gray-500 mt-1">From your account</p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <Label className="text-sm font-medium text-gray-700">Phone Number *</Label>
                                            <Input
                                                type="tel"
                                                value={formData.phone}
                                                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                                placeholder="+1 (555) 123-4567"
                                                required
                                                className="mt-1.5 bg-white border-gray-200"
                                            />
                                        </div>
                                        <div>
                                            <Label className="text-sm font-medium text-gray-700">Years of Experience in Hospitality *</Label>
                                            <Input
                                                type="number"
                                                value={formData.experience_years}
                                                onChange={(e) => setFormData({ ...formData, experience_years: e.target.value })}
                                                placeholder="5"
                                                min="0"
                                                required
                                                className="mt-1.5 bg-white border-gray-200"
                                            />
                                        </div>
                                    </div>

                                </div>
                            </div>
                        )}

                        {/* Step 2: Hotel Information */}
                        {currentStep === 2 && (
                            <div className="space-y-6">
                                <div>
                                    <h3 className="text-2xl font-bold text-gray-900 mb-2">Hotel Information</h3>
                                    <p className="text-gray-600">Provide details about your hotel property.</p>
                                </div>

                                <div className="space-y-5 mt-8">
                                    {/* Hotel Image Upload */}
                                    <div>
                                        <Label className="text-sm font-medium text-gray-700">Hotel Image *</Label>
                                        <div className="mt-1.5">
                                            {imagePreview ? (
                                                <div className="relative w-full h-64 rounded-lg overflow-hidden border-2 border-gray-200">
                                                    <img
                                                        src={imagePreview}
                                                        alt="Hotel preview"
                                                        className="w-full h-full object-cover"
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={removeImage}
                                                        className="absolute top-3 right-3 p-2 bg-red-600 text-white rounded-full hover:bg-red-700 transition-colors shadow-lg"
                                                    >
                                                        <X className="h-4 w-4" />
                                                    </button>
                                                </div>
                                            ) : (
                                                <label className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-[#C9A962] hover:bg-gray-50 transition-colors">
                                                    <div className="flex flex-col items-center justify-center py-6">
                                                        <Upload className="h-12 w-12 text-gray-400 mb-3" />
                                                        <p className="text-sm font-medium text-gray-700 mb-1">
                                                            Click to upload hotel image
                                                        </p>
                                                        <p className="text-xs text-gray-500">
                                                            PNG, JPG or WEBP (max. 5MB)
                                                        </p>
                                                    </div>
                                                    <input
                                                        type="file"
                                                        accept="image/*"
                                                        onChange={handleImageChange}
                                                        className="hidden"
                                                        required
                                                    />
                                                </label>
                                            )}
                                        </div>
                                    </div>

                                    <div>
                                        <Label className="text-sm font-medium text-gray-700">Hotel Name *</Label>
                                        <Input
                                            value={formData.hotel_name}
                                            onChange={(e) => setFormData({ ...formData, hotel_name: e.target.value })}
                                            placeholder="Grand Plaza Hotel"
                                            required
                                            className="mt-1.5 bg-white border-gray-200"
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <Label className="text-sm font-medium text-gray-700">Hotel Type *</Label>
                                            <Select
                                                value={formData.hotel_type}
                                                onValueChange={(value) => setFormData({ ...formData, hotel_type: value })}
                                            >
                                                <SelectTrigger className="mt-1.5 bg-white border-gray-200">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="Luxury">Luxury</SelectItem>
                                                    <SelectItem value="Resort">Resort</SelectItem>
                                                    <SelectItem value="Business">Business</SelectItem>
                                                    <SelectItem value="Boutique">Boutique</SelectItem>
                                                    <SelectItem value="Lodge">Lodge</SelectItem>
                                                    <SelectItem value="Inn">Inn</SelectItem>
                                                    <SelectItem value="Family">Family</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div>
                                            <Label className="text-sm font-medium text-gray-700">Number of Rooms *</Label>
                                            <Input
                                                type="number"
                                                value={formData.number_of_rooms}
                                                onChange={(e) => setFormData({ ...formData, number_of_rooms: e.target.value })}
                                                placeholder="50"
                                                min="1"
                                                required
                                                className="mt-1.5 bg-white border-gray-200"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <Label className="text-sm font-medium text-gray-700">Hotel Location *</Label>
                                        <Input
                                            value={formData.hotel_location}
                                            onChange={(e) => setFormData({ ...formData, hotel_location: e.target.value })}
                                            placeholder="New York, NY"
                                            required
                                            className="mt-1.5 bg-white border-gray-200"
                                        />
                                    </div>

                                    <div>
                                        <Label className="text-sm font-medium text-gray-700">Hotel Description *</Label>
                                        <Textarea
                                            value={formData.description}
                                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                            placeholder="Describe your hotel, its amenities, unique features, and what makes it special..."
                                            rows={5}
                                            required
                                            className="mt-1.5 bg-white border-gray-200 resize-none"
                                        />
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Step 3: Business Documentation */}
                        {currentStep === 3 && (
                            <div className="space-y-6">
                                <div>
                                    <h3 className="text-2xl font-bold text-gray-900 mb-2">Business Documentation</h3>
                                    <p className="text-gray-600">Provide your business registration and tax information.</p>
                                </div>

                                <div className="space-y-5 mt-8">
                                    <div>
                                        <Label className="text-sm font-medium text-gray-700">Business License Number *</Label>
                                        <Input
                                            value={formData.business_license}
                                            onChange={(e) => setFormData({ ...formData, business_license: e.target.value })}
                                            placeholder="BL-2024-001234"
                                            required
                                            className="mt-1.5 bg-white border-gray-200 font-mono"
                                        />
                                        <p className="text-xs text-gray-500 mt-1">Enter your official business license registration number</p>
                                    </div>

                                    <div>
                                        <Label className="text-sm font-medium text-gray-700">Tax ID / EIN *</Label>
                                        <Input
                                            value={formData.tax_id}
                                            onChange={(e) => setFormData({ ...formData, tax_id: e.target.value })}
                                            placeholder="TAX-987654321"
                                            required
                                            className="mt-1.5 bg-white border-gray-200 font-mono"
                                        />
                                        <p className="text-xs text-gray-500 mt-1">Enter your Tax Identification Number or Employer Identification Number</p>
                                    </div>

                                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-6">
                                        <p className="text-sm text-blue-800">
                                            <strong>Note:</strong> All information will be verified during the approval process. Please ensure all details are accurate and up-to-date.
                                        </p>
                                    </div>

                                    <div className="flex items-start gap-3 mt-6 p-4 bg-gray-50 rounded-lg">
                                        <input
                                            type="checkbox"
                                            id="terms"
                                            checked={formData.terms_accepted}
                                            onChange={(e) => setFormData({ ...formData, terms_accepted: e.target.checked })}
                                            className="w-5 h-5 mt-0.5 rounded border-gray-300 text-[#C9A962] focus:ring-[#C9A962]"
                                            required
                                        />
                                        <Label htmlFor="terms" className="text-sm text-gray-700 cursor-pointer">
                                            I confirm that all information provided is accurate and truthful. I agree to the terms and conditions of the Oasis Gateways Hotel Owner Program and understand that my application will be reviewed by the admin team.
                                        </Label>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Navigation Buttons */}
                        <div className="flex items-center justify-between mt-10 pt-6 border-t border-gray-200">
                            <button
                                type="button"
                                onClick={prevStep}
                                disabled={currentStep === 1}
                                className={`px-6 py-3 rounded-lg font-medium transition-colors ${currentStep === 1
                                    ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                                    }`}
                            >
                                Previous
                            </button>

                            {currentStep < 3 ? (
                                <button
                                    type="button"
                                    onClick={nextStep}
                                    disabled={!validateStep()}
                                    className={`px-6 py-3 rounded-lg font-medium transition-colors ${validateStep()
                                        ? "bg-[#C9A962] text-white hover:bg-[#B8984E]"
                                        : "bg-gray-300 text-gray-500 cursor-not-allowed"
                                        }`}
                                >
                                    Next Step
                                </button>
                            ) : (
                                <button
                                    type="submit"
                                    disabled={!validateStep() || !formData.terms_accepted || isSubmitting}
                                    className={`px-6 py-3 rounded-lg font-medium transition-colors ${validateStep() && formData.terms_accepted && !isSubmitting
                                        ? "bg-[#C9A962] text-white hover:bg-[#B8984E]"
                                        : "bg-gray-300 text-gray-500 cursor-not-allowed"
                                        }`}
                                >
                                    {isSubmitting ? (
                                        <span className="flex items-center gap-2">
                                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                            Submitting...
                                        </span>
                                    ) : (
                                        "Submit Application"
                                    )}
                                </button>
                            )}
                        </div>
                    </form>
                </div>

                {/* Help Section */}
                <div className="mt-6 bg-white rounded-xl p-6 border border-gray-200">
                    <h4 className="font-semibold text-gray-900 mb-2">Need Help?</h4>
                    <p className="text-sm text-gray-600">
                        If you have any questions about the application process, please contact our support team at{" "}
                        <a href="mailto:support@oasisgateways.com" className="text-[#C9A962] hover:underline">
                            support@oasisgateways.com
                        </a>
                    </p>
                </div>
            </div>
        </div>
    );
}
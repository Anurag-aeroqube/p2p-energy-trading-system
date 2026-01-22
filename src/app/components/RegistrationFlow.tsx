import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { Label } from '@/app/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/app/components/ui/select';
import { Progress } from '@/app/components/ui/progress';
import { Check, ChevronRight, ChevronLeft, User, MapPin, Zap, Lock, FileCheck, Shield, Folder, AlertCircle, CheckCircle, Building2 } from 'lucide-react';
import { Badge } from '@/app/components/ui/badge';
import { Alert, AlertDescription } from '@/app/components/ui/alert';
import { Checkbox } from '@/app/components/ui/checkbox';

interface RegistrationFlowProps {
  onComplete: (userData: any) => void;
  onBack: () => void;
}

const userTypes = {
  prosumer: [
    'Residential Electricity Buyer & Seller',
    'Commercial Electricity Buyer & Seller',
    'Industrial Electricity Buyer & Seller'
  ],
  consumer: [
    'Residential Electricity Buyer',
    'Commercial Electricity Buyer',
    'Industrial Electricity Buyer'
  ]
};

const states = ['Maharashtra', 'Gujarat', 'Delhi', 'Karnataka', 'Tamil Nadu', 'Uttar Pradesh', 'West Bengal'];

const discomsByState: Record<string, string[]> = {
  'Maharashtra': ['MSEDCL', 'Adani Electricity Mumbai', 'BEST'],
  'Gujarat': ['DGVCL', 'UGVCL', 'MGVCL', 'PGVCL'],
  'Delhi': ['BSES Rajdhani', 'BSES Yamuna', 'TPDDL'],
  'Karnataka': ['BESCOM', 'GESCOM', 'MESCOM', 'HESCOM', 'CESCO'],
  'Tamil Nadu': ['TANGEDCO'],
  'Uttar Pradesh': ['DVVNL', 'PVVNL', 'MVVNL', 'PuVVNL'],
  'West Bengal': ['CESC', 'WBSEDCL']
};

// Persona and user type specific document requirements
const getIssuedDocuments = (userType: string) => {
  const isResidential = userType.includes('Residential');
  const isProsumer = userType.includes('Seller');
  
  const baseDocuments = ['Aadhaar Card', 'Electricity Connection Proof'];
  
  if (isResidential && isProsumer) {
    return [...baseDocuments, 'Solar Panel Installation Certificate', 'Net Metering Approval Certificate', 'Property Ownership Document'];
  } else if (isResidential) {
    return [...baseDocuments, 'Address Proof (Issued Document)'];
  } else {
    // Commercial/Industrial
    return [...baseDocuments, 'Company Incorporation Certificate', 'GST Registration Certificate', 'Company PAN Card', 'Authorized Signatory Proof'];
  }
};

const getSelfUploadDocuments = (userType: string) => {
  const isResidential = userType.includes('Residential');
  const isProsumer = userType.includes('Seller');
  
  const baseDocuments = ['Recent Electricity Bill (Last 3 months)', 'Bank Account Details'];
  
  if (isResidential && isProsumer) {
    return ['Solar Panel Specifications', 'System Capacity Details', ...baseDocuments];
  } else if (isResidential) {
    return [...baseDocuments, 'Address Proof (Self-upload)'];
  } else {
    // Commercial/Industrial
    return [...baseDocuments, 'Company Address Proof', 'Board Resolution for Authorized Signatory', 'Company Bank Account Details', 'Energy Audit Report (if applicable)'];
  }
};

const steps = [
  { id: 1, name: 'User Type', icon: User },
  { id: 2, name: 'Phone & Email', icon: FileCheck },
  { id: 3, name: 'Location', icon: MapPin },
  { id: 4, name: 'DISCOM', icon: Zap },
  { id: 5, name: 'eKYC', icon: Shield },
  { id: 6, name: 'DigiLocker', icon: Folder },
  { id: 7, name: 'Password', icon: Lock }
];

export function RegistrationFlow({ onComplete, onBack }: RegistrationFlowProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    persona: '',
    userType: '',
    phoneNumber: '',
    email: '',
    state: '',
    discom: '',
    circle: '',
    division: '',
    subDivision: '',
    aadhaarNumber: '',
    aadhaarOTP: '',
    aadhaarVerified: false,
    digilockerIssuedConsent: false,
    digilockerSelfUploadConsent: false,
    digilockerIssuedConnected: false,
    digilockerSelfUploadConnected: false,
    password: '',
    confirmPassword: ''
  });
  const [otpSent, setOtpSent] = useState(false);
  const [showRegistrationComplete, setShowRegistrationComplete] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const isResidential = formData.userType.includes('Residential');
  const isCommercialOrIndustrial = formData.userType.includes('Commercial') || formData.userType.includes('Industrial');

  const progress = (currentStep / steps.length) * 100;

  // Validation functions
  const validatePhone = (phone: string): boolean => {
    const phoneRegex = /^[6-9]\d{9}$/;
    return phoneRegex.test(phone);
  };

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validateAadhaar = (aadhaar: string): boolean => {
    const aadhaarRegex = /^\d{12}$/;
    return aadhaarRegex.test(aadhaar);
  };

  const validatePassword = (password: string): boolean => {
    // At least 8 characters, 1 uppercase, 1 lowercase, 1 number, 1 special character
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    return passwordRegex.test(password);
  };

  const validateOTP = (otp: string): boolean => {
    const otpRegex = /^\d{6}$/;
    return otpRegex.test(otp);
  };

  const handleNext = () => {
    // Clear previous errors
    setErrors({});
    
    // Validate current step
    let newErrors: Record<string, string> = {};
    
    if (currentStep === 2) {
      if (!validatePhone(formData.phoneNumber)) {
        newErrors.phoneNumber = 'Please enter a valid 10-digit mobile number starting with 6-9';
      }
      if (!validateEmail(formData.email)) {
        newErrors.email = 'Please enter a valid email address';
      }
    }
    
    if (currentStep === 5) {
      if (!validateAadhaar(formData.aadhaarNumber)) {
        newErrors.aadhaarNumber = 'Please enter a valid 12-digit Aadhaar number';
      }
      if (otpSent && !validateOTP(formData.aadhaarOTP)) {
        newErrors.aadhaarOTP = 'Please enter a valid 6-digit OTP';
      }
    }
    
    if (currentStep === 7) {
      if (!validatePassword(formData.password)) {
        newErrors.password = 'Password must be at least 8 characters with uppercase, lowercase, number, and special character';
      }
      if (formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = 'Passwords do not match';
      }
    }
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    
    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1);
    } else {
      setShowRegistrationComplete(true);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    } else {
      onBack();
    }
  };

  const isStepValid = () => {
    switch (currentStep) {
      case 1:
        return formData.persona && formData.userType;
      case 2:
        return formData.phoneNumber && formData.email;
      case 3:
        return formData.state;
      case 4:
        return formData.discom;
      case 5:
        return formData.aadhaarVerified;
      case 6:
        return formData.digilockerIssuedConnected && formData.digilockerSelfUploadConnected;
      case 7:
        return formData.password && formData.password === formData.confirmPassword;
      default:
        return false;
    }
  };

  const handleSendAadhaarOTP = () => {
    // Simulate sending OTP to Aadhaar registered mobile
    setOtpSent(true);
    setTimeout(() => {
      alert('OTP sent to your Aadhaar registered mobile number');
    }, 100);
  };

  const handleVerifyAadhaarOTP = () => {
    // Simulate OTP verification
    if (formData.aadhaarOTP.length === 6) {
      setFormData({ ...formData, aadhaarVerified: true });
      alert('Aadhaar verified successfully!');
    }
  };

  const handleConnectDigiLockerIssued = () => {
    // Simulate DigiLocker connection for issued documents
    if (formData.digilockerIssuedConsent) {
      setFormData({ ...formData, digilockerIssuedConnected: true });
      alert('DigiLocker connected! Issued documents fetched successfully.');
    }
  };

  const handleConnectDigiLockerSelfUpload = () => {
    // Simulate DigiLocker connection for self-uploaded documents
    if (formData.digilockerSelfUploadConsent) {
      setFormData({ ...formData, digilockerSelfUploadConnected: true });
      alert('DigiLocker connected! You can now upload self-signed documents.');
    }
  };

  const handleCompleteRegistration = () => {
    onComplete(formData);
  };

  // Registration complete modal
  if (showRegistrationComplete) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-2xl shadow-xl">
          <CardContent className="p-8">
            <div className="text-center space-y-6">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle className="w-12 h-12 text-green-600" />
              </div>
              
              <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-2">Registration Submitted!</h2>
                <p className="text-gray-600">Thank you for completing the registration process</p>
              </div>

              <Alert className="bg-blue-50 border-blue-200 text-left">
                <AlertCircle className="h-5 w-5 text-blue-600" />
                <AlertDescription className="text-blue-900">
                  <strong className="block mb-2">What happens next?</strong>
                  <ul className="space-y-2 text-sm">
                    <li>✓ Your application will be validated by <strong>{formData.discom}</strong></li>
                    <li>✓ A unique <strong>Participant ID</strong> will be created after eligibility verification by DISCOM</li>
                    <li>✓ A <strong>Digital Verification Certificate</strong> will be issued by DISCOM and stored in your DigiLocker</li>
                    <li>✓ You can use this certificate along with your Participant ID to login to the P2P Energy Trading Platform</li>
                  </ul>
                </AlertDescription>
              </Alert>

              <Alert className="bg-green-50 border-green-200 text-left">
                <CheckCircle className="h-5 w-5 text-green-600" />
                <AlertDescription className="text-green-900">
                  <strong className="block mb-2">Registration Details</strong>
                  <div className="grid sm:grid-cols-2 grid-cols-1 gap-2 text-sm">
                    <div><strong>Email:</strong> {formData.email}</div>
                    <div><strong>Phone:</strong> {formData.phoneNumber}</div>
                    <div><strong>State:</strong> {formData.state}</div>
                    <div><strong>DISCOM:</strong> {formData.discom}</div>
                    <div className="sm:col-span-2"><strong>User Type:</strong> {formData.userType}</div>
                  </div>
                </AlertDescription>
              </Alert>

              <div className="space-y-2">
                <p className="text-sm text-gray-600">
                  You will receive a confirmation email at <strong>{formData.email}</strong> within 24-48 hours.
                </p>
                <p className="text-sm text-gray-600">
                  Check your DigiLocker for the Digital Verification Certificate once validation is complete.
                </p>
              </div>

              <Button onClick={handleCompleteRegistration} className="w-full cursor-pointer" size="lg">
                Return to Login
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-4xl shadow-xl">
        <CardHeader>
          <div className="flex items-center justify-between mb-4">
            <div>
              <CardTitle className="text-2xl">Registration</CardTitle>
              <CardDescription>P2P Energy Trading Platform</CardDescription>
            </div>
            <Badge variant="outline" className="text-sm">
              Step {currentStep} of {steps.length}
            </Badge>
          </div>
          
          {/* Progress Bar */}
          <Progress value={progress} className="h-2" />
          
          {/* Stepper */}
          <div className="flex justify-between mt-6 overflow-x-auto">
            {steps.map((step, index) => {
              const StepIcon = step.icon;
              const isCompleted = currentStep > step.id;
              const isCurrent = currentStep === step.id;
              
              return (
                <div key={step.id} className="flex flex-col items-center pb-2 flex-1 min-w-[80px]">
                  <div className={`
                    w-12 h-12 rounded-full flex items-center justify-center transition-all
                    ${isCompleted ? 'bg-green-500 text-white' : 
                      isCurrent ? 'bg-blue-500 text-white' : 
                      'bg-gray-200 text-gray-500'}
                  `}>
                    {isCompleted ? <Check className="w-6 h-6" /> : <StepIcon className="w-6 h-6" />}
                  </div>
                  <span className={`text-xs mt-2 text-center ${isCurrent ? 'font-semibold' : ''}`}>
                    {step.name}
                  </span>
                </div>
              );
            })}
          </div>
        </CardHeader>

        <CardContent className="space-y-6 sm:pt-6">
          {/* Step 1: User Type Selection */}
          {currentStep === 1 && (
            <div className="space-y-4 animate-in fade-in-50 duration-500">
              <div>
                <Label>Select Persona</Label>
                <div className="grid sm:grid-cols-2 gap-4 mt-2">
                  <Card 
                    className={`cursor-pointer transition-all hover:shadow-md ${
                      formData.persona === 'prosumer' ? 'border-2 border-blue-500 bg-blue-50' : ''
                    }`}
                    onClick={() => setFormData({ ...formData, persona: 'prosumer', userType: '' })}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center space-x-2">
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                          <Zap className="w-6 h-6 text-blue-600" />
                        </div>
                        <div>
                          <h4 className="font-semibold">Prosumer</h4>
                          <p className="text-xs text-gray-600">Buyer & Seller</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card 
                    className={`cursor-pointer transition-all hover:shadow-md ${
                      formData.persona === 'consumer' ? 'border-2 border-green-500 bg-green-50' : ''
                    }`}
                    onClick={() => setFormData({ ...formData, persona: 'consumer', userType: '' })}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center space-x-2">
                        <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                          <User className="w-6 h-6 text-green-600" />
                        </div>
                        <div>
                          <h4 className="font-semibold">Consumer</h4>
                          <p className="text-xs text-gray-600">Buyer Only</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>

              {formData.persona && (
                <div className="animate-in fade-in-50 duration-500">
                  <Label>Choose User Type</Label>
                  <Select 
                    value={formData.userType} 
                    onValueChange={(value) => setFormData({ ...formData, userType: value })}
                  >
                    <SelectTrigger className="mt-2">
                      <SelectValue placeholder="Select user type" />
                    </SelectTrigger>
                    <SelectContent>
                      {userTypes[formData.persona as keyof typeof userTypes].map((type) => (
                        <SelectItem key={type} value={type}>{type}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>
          )}

          {/* Step 2: Phone & Email */}
          {currentStep === 2 && (
            <div className="space-y-4 animate-in fade-in-50 duration-500">
              {isCommercialOrIndustrial && (
                <Alert className="bg-orange-50 border-orange-200">
                  <Building2 className="h-4 w-4 text-orange-600" />
                  <AlertDescription className="text-orange-900">
                    <strong>Important for Commercial/Industrial Users:</strong>
                    <br />
                    Please provide the phone number and Aadhaar details of the <strong>Authorized Signatory</strong> of your company/business. 
                    This person should have the authority to represent the organization on this platform.
                  </AlertDescription>
                </Alert>
              )}

              <div>
                <Label htmlFor="phoneNumber">
                  {isCommercialOrIndustrial ? 'Authorized Signatory Phone Number (Aadhaar Registered)' : 'Aadhaar Registered Phone Number'}
                </Label>
                <Input
                  id="phoneNumber"
                  type="tel"
                  placeholder="+91 XXXXXXXXXX"
                  value={formData.phoneNumber}
                  onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                  className="mt-2"
                />
                <p className="text-xs text-gray-600 mt-1">This phone should be registered with DISCOM</p>
                {errors.phoneNumber && <p className="text-xs text-red-600 mt-1">{errors.phoneNumber}</p>}
              </div>
              
              <div>
                <Label htmlFor="email">{isCommercialOrIndustrial ? 'Company Email Address' : 'Email Address'}</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder={isCommercialOrIndustrial ? 'company@example.com' : 'your.email@example.com'}
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="mt-2"
                />
                {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email}</p>}
              </div>
            </div>
          )}

          {/* Step 3: Location */}
          {currentStep === 3 && (
            <div className="space-y-4 animate-in fade-in-50 duration-500">
              <div>
                <Label>Select State</Label>
                <Select 
                  value={formData.state} 
                  onValueChange={(value) => setFormData({ ...formData, state: value, discom: '' })}
                >
                  <SelectTrigger className="mt-2">
                    <SelectValue placeholder="Choose state" />
                  </SelectTrigger>
                  <SelectContent>
                    {states.map((state) => (
                      <SelectItem key={state} value={state}>{state}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          {/* Step 4: DISCOM Selection */}
          {currentStep === 4 && (
            <div className="space-y-4 animate-in fade-in-50 duration-500">
              <div>
                <Label>Select DISCOM</Label>
                <div className="text-sm text-gray-600 mb-2">
                  State: <span className="font-semibold">{formData.state}</span>
                </div>
                <Select 
                  value={formData.discom} 
                  onValueChange={(value) => setFormData({ ...formData, discom: value })}
                >
                  <SelectTrigger className="mt-2">
                    <SelectValue placeholder="Choose DISCOM" />
                  </SelectTrigger>
                  <SelectContent>
                    {formData.state && discomsByState[formData.state]?.map((discom) => (
                      <SelectItem key={discom} value={discom}>{discom}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {formData.discom && (
                <div className="space-y-4 animate-in fade-in-50 duration-500 pt-4 border-t">
                  <div className="bg-blue-50 p-3 rounded-lg">
                    <p className="text-xs text-blue-800">
                      <strong>Optional:</strong> Provide additional location details if available
                    </p>
                  </div>

                  <div>
                    <Label htmlFor="circle">Circle (Optional)</Label>
                    <Input
                      id="circle"
                      type="text"
                      placeholder="Enter Circle"
                      value={formData.circle}
                      onChange={(e) => setFormData({ ...formData, circle: e.target.value })}
                      className="mt-2"
                    />
                  </div>

                  <div>
                    <Label htmlFor="division">Division (Optional)</Label>
                    <Input
                      id="division"
                      type="text"
                      placeholder="Enter Division"
                      value={formData.division}
                      onChange={(e) => setFormData({ ...formData, division: e.target.value })}
                      className="mt-2"
                    />
                  </div>

                  <div>
                    <Label htmlFor="subDivision">Sub-division (Optional)</Label>
                    <Input
                      id="subDivision"
                      type="text"
                      placeholder="Enter Sub-division"
                      value={formData.subDivision}
                      onChange={(e) => setFormData({ ...formData, subDivision: e.target.value })}
                      className="mt-2"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Step 5: eKYC - Aadhaar Verification */}
          {currentStep === 5 && (
            <div className="space-y-4 animate-in fade-in-50 duration-500">
              <div className="bg-blue-50 p-4 rounded-lg mb-4">
                <h3 className="font-semibold text-blue-900 flex items-center gap-2 mb-2">
                  <Shield className="w-5 h-5" />
                  Aadhaar-based eKYC Verification
                </h3>
                <p className="text-sm text-blue-800">
                  {isCommercialOrIndustrial 
                    ? 'Complete identity verification using the Aadhaar of the Authorized Signatory. An OTP will be sent to the registered mobile number.'
                    : 'Complete your identity verification using Aadhaar. An OTP will be sent to your Aadhaar-registered mobile number.'}
                </p>
              </div>

              {isCommercialOrIndustrial && (
                <Alert className="bg-orange-50 border-orange-200">
                  <Building2 className="h-4 w-4 text-orange-600" />
                  <AlertDescription className="text-orange-900 text-sm">
                    <strong>For Commercial/Industrial Users:</strong>
                    <br />
                    Enter the Aadhaar number of the <strong>Authorized Signatory</strong> who will represent your company/business on this platform.
                  </AlertDescription>
                </Alert>
              )}

              <Alert className="bg-amber-50 border-amber-200">
                <AlertCircle className="h-4 w-4 text-amber-600" />
                <AlertDescription className="text-amber-900 text-sm">
                  <strong>Privacy Notice:</strong> Your Aadhaar number is used only for identity validation and is NOT stored on our platform. 
                  This is a one-time verification process for KYC compliance.
                </AlertDescription>
              </Alert>

              <div>
                <Label htmlFor="aadhaarNumber">
                  {isCommercialOrIndustrial ? 'Authorized Signatory Aadhaar Number' : 'Aadhaar Number'}
                </Label>
                <Input
                  id="aadhaarNumber"
                  type="text"
                  placeholder="XXXX XXXX XXXX"
                  maxLength={12}
                  value={formData.aadhaarNumber}
                  onChange={(e) => setFormData({ ...formData, aadhaarNumber: e.target.value.replace(/\D/g, '') })}
                  className="mt-2"
                  disabled={formData.aadhaarVerified}
                />
                <p className="text-xs text-gray-500 mt-1">
                  🔒 Not stored • Used only for verification
                </p>
                {errors.aadhaarNumber && <p className="text-xs text-red-600 mt-1">{errors.aadhaarNumber}</p>}
              </div>

              {!otpSent && !formData.aadhaarVerified && (
                <Button 
                  onClick={handleSendAadhaarOTP}
                  disabled={formData.aadhaarNumber.length !== 12}
                  className="w-full cursor-pointer"
                >
                  <Shield className="w-4 h-4 mr-2" />
                  Send OTP to Aadhaar Registered Mobile
                </Button>
              )}

              {otpSent && !formData.aadhaarVerified && (
                <div className="space-y-3">
                  <div>
                    <Label htmlFor="aadhaarOTP">Enter OTP</Label>
                    <Input
                      id="aadhaarOTP"
                      type="text"
                      placeholder="Enter 6-digit OTP"
                      maxLength={6}
                      value={formData.aadhaarOTP}
                      onChange={(e) => setFormData({ ...formData, aadhaarOTP: e.target.value.replace(/\D/g, '') })}
                      className="mt-2"
                    />
                    <p className="text-xs text-gray-600 mt-1">OTP sent to Aadhaar registered mobile</p>
                    {errors.aadhaarOTP && <p className="text-xs text-red-600 mt-1">{errors.aadhaarOTP}</p>}
                  </div>
                  
                  <Button 
                    onClick={handleVerifyAadhaarOTP}
                    disabled={formData.aadhaarOTP.length !== 6}
                    className="w-full cursor-pointer"
                  >
                    <Check className="w-4 h-4 mr-2" />
                    Verify OTP & Complete eKYC
                  </Button>

                  <Button 
                    variant="outline"
                    onClick={() => setOtpSent(false)}
                    className="w-full cursor-pointer"
                  >
                    Resend OTP
                  </Button>
                </div>
              )}

              {formData.aadhaarVerified && (
                <Alert className="bg-green-50 border-green-200">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <AlertDescription className="text-green-800">
                    <strong>Aadhaar Verified Successfully!</strong>
                    <br />
                    {isCommercialOrIndustrial 
                      ? 'Authorized signatory identity verified. Proceed to document verification.'
                      : 'Your identity has been verified. Proceed to document verification.'}
                  </AlertDescription>
                </Alert>
              )}
            </div>
          )}

          {/* Step 6: DigiLocker Integration */}
          {currentStep === 6 && (
            <div className="space-y-6 animate-in fade-in-50 duration-500">
              {/* DigiLocker Header */}
              <div className="bg-gradient-to-r from-indigo-500 to-purple-600 p-6 rounded-lg text-white">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center">
                    <Folder className="w-7 h-7 text-indigo-600" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold">DigiLocker Integration</h3>
                    <p className="text-sm text-indigo-100">Secure Document Management by Govt. of India</p>
                  </div>
                </div>
                <p className="text-sm text-indigo-50 mt-2">
                  Connect your DigiLocker to fetch verified documents and upload required self-signed documents for registration.
                </p>
              </div>

              {/* Issued Documents Authorization */}
              <div className="border-2 border-indigo-200 rounded-lg p-3 sm:p-5 bg-indigo-50">
                <div className="flex items-start gap-3 mb-3">
                  <div className="w-10 h-10 bg-indigo-600 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <FileCheck className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-indigo-900 text-lg">Authorization 1: Issued Documents</h4>
                    <p className="text-sm text-indigo-700 mt-1">
                      Access government-issued and verified documents from your DigiLocker
                    </p>
                  </div>
                </div>

                <div className="bg-white p-4 rounded-lg mb-4">
                  <h5 className="font-semibold text-sm mb-2 text-gray-700">
                    Documents to be fetched ({formData.userType || 'select user type'}):
                  </h5>
                  <ul className="text-sm space-y-1 text-gray-700">
                    {formData.userType && getIssuedDocuments(formData.userType).map((doc, idx) => (
                      <li key={idx} className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 bg-indigo-600 rounded-full"></div>
                        {doc}
                      </li>
                    ))}
                  </ul>
                </div>

                {!formData.digilockerIssuedConnected && (
                  <>
                    <div className="flex items-start gap-2 mb-3">
                      <Checkbox
                        id="digilockerIssuedConsent"
                        checked={formData.digilockerIssuedConsent}
                        onCheckedChange={(checked) => setFormData({ ...formData, digilockerIssuedConsent: checked as boolean })}
                      />
                      <Label htmlFor="digilockerIssuedConsent" className="text-sm cursor-pointer text-gray-700">
                        I authorize P2P Energy Trading Platform to access my DigiLocker account and retrieve 
                        the issued documents listed above for verification purposes.
                      </Label>
                    </div>

                    <Button 
                      onClick={handleConnectDigiLockerIssued}
                      disabled={!formData.digilockerIssuedConsent}
                      className="w-full bg-indigo-600 hover:bg-indigo-700 cursor-pointer  "
                    >
                      <Folder className="w-4 h-4 sm:mr-2" />
                      Connect DigiLocker for Issued Documents
                    </Button>
                  </>
                )}

                {formData.digilockerIssuedConnected && (
                  <Alert className="bg-green-50 border-green-200">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <AlertDescription className="text-green-800">
                      <strong>Issued Documents Fetched Successfully!</strong>
                    </AlertDescription>
                  </Alert>
                )}
              </div>

              {/* Self-Upload Documents Authorization */}
              <div className="border-2 border-purple-200 rounded-lg p-5 bg-purple-50">
                <div className="flex items-start gap-3 mb-3">
                  <div className="w-10 h-10 bg-purple-600 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <Folder className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-purple-900 text-lg">Authorization 2: Self-Signed Documents</h4>
                    <p className="text-sm text-purple-700 mt-1">
                      Upload self-signed documents required for registration
                    </p>
                  </div>
                </div>

                <div className="bg-white p-4 rounded-lg mb-4">
                  <h5 className="font-semibold text-sm mb-2 text-gray-700">
                    Documents to upload ({formData.userType || 'select user type'}):
                  </h5>
                  <ul className="text-sm space-y-1 text-gray-700">
                    {formData.userType && getSelfUploadDocuments(formData.userType).map((doc, idx) => (
                      <li key={idx} className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 bg-purple-600 rounded-full"></div>
                        {doc}
                      </li>
                    ))}
                  </ul>
                </div>

                {!formData.digilockerSelfUploadConnected && (
                  <>
                    <div className="flex items-start gap-2 mb-3">
                      <Checkbox
                        id="digilockerSelfUploadConsent"
                        checked={formData.digilockerSelfUploadConsent}
                        onCheckedChange={(checked) => setFormData({ ...formData, digilockerSelfUploadConsent: checked as boolean })}
                      />
                      <Label htmlFor="digilockerSelfUploadConsent" className="text-sm cursor-pointer text-gray-700">
                        I authorize P2P Energy Trading Platform to access my DigiLocker account for uploading 
                        self-signed documents listed above.
                      </Label>
                    </div>

                    <Button 
                      onClick={handleConnectDigiLockerSelfUpload}
                      disabled={!formData.digilockerSelfUploadConsent}
                      className="w-full bg-purple-600 hover:bg-purple-700"
                    >
                      <Folder className="w-4 h-4 sm:mr-2" />
                      Connect DigiLocker for Self-Upload
                    </Button>
                  </>
                )}

                {formData.digilockerSelfUploadConnected && (
                  <Alert className="bg-green-50 border-green-200">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <AlertDescription className="text-green-800">
                      <strong>Ready to Upload Documents!</strong>
                      <br />
                      You can now upload the required self-signed documents.
                    </AlertDescription>
                  </Alert>
                )}
              </div>

              {formData.digilockerIssuedConnected && formData.digilockerSelfUploadConnected && (
                <Alert className="bg-green-50 border-green-200">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <AlertDescription className="text-green-800">
                    <strong>DigiLocker Integration Complete!</strong>
                    <br />
                    All documents have been verified. Proceed to create your password.
                  </AlertDescription>
                </Alert>
              )}
            </div>
          )}

          {/* Step 7: Password */}
          {currentStep === 7 && (
            <div className="space-y-4 animate-in fade-in-50 duration-500">
              <div>
                <Label htmlFor="password">Create Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="mt-2"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Use a strong password with at least 8 characters
                </p>
                {errors.password && <p className="text-xs text-red-600 mt-1">{errors.password}</p>}
              </div>
              
              <div>
                <Label htmlFor="confirmPassword">Confirm Password</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  placeholder="Re-enter password"
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  className="mt-2"
                />
                {formData.password && formData.confirmPassword && formData.password !== formData.confirmPassword && (
                  <p className="text-xs text-red-600 mt-1">Passwords do not match</p>
                )}
                {errors.confirmPassword && <p className="text-xs text-red-600 mt-1">{errors.confirmPassword}</p>}
              </div>

              <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                <h4 className="font-semibold text-green-800 mb-3 flex items-center gap-2">
                  <CheckCircle className="w-5 h-5" />
                  Registration Summary
                </h4>
                <div className="space-y-1.5 text-sm">
                  <p><strong>Persona:</strong> {formData.persona}</p>
                  <p><strong>User Type:</strong> {formData.userType}</p>
                  <p><strong>Email:</strong> {formData.email}</p>
                  <p><strong>Phone:</strong> {formData.phoneNumber}</p>
                  <p><strong>State:</strong> {formData.state}</p>
                  <p><strong>DISCOM:</strong> {formData.discom}</p>
                  <p><strong>Aadhaar Verified:</strong> ✓ Yes</p>
                  <p><strong>DigiLocker Connected:</strong> ✓ Yes (Issued & Self-upload)</p>
                </div>
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex justify-between pt-6 border-t">
            <Button variant="outline" onClick={handlePrevious} className='cursor-pointer' >
              <ChevronLeft className="w-4 h-4 sm:mr-2" />
              {currentStep === 1 ? 'Back to Login' : 'Previous'}
            </Button>
            
            <Button onClick={handleNext} disabled={!isStepValid()} className='cursor-pointer' >
              {currentStep === steps.length ? 'Complete Registration' : 'Next'}
              {currentStep < steps.length && <ChevronRight className="w-4 h-4 sm:ml-2" />}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
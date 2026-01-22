import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { Label } from '@/app/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/app/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/app/components/ui/select';
import { Zap, Lock, Phone, FileText, Folder, Shield, CheckCircle, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from '@/app/components/ui/alert';

interface LoginPageProps {
  onLogin: (credentials: any) => void;
  onRegister: () => void;
}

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

export function LoginPage({ onLogin, onRegister }: LoginPageProps) {
  const [phoneLogin, setPhoneLogin] = useState({ phoneNumber: '', password: '', captcha: '' });
  const [digilockerLogin, setDigilockerLogin] = useState({ 
    state: '',
    discom: '',
    participantId: '', 
    phoneNumber: '', 
    otp: '',
    otpSent: false,
    digilockerConnected: false,
    certificateFetched: false
  });
  const [captchaValue] = useState(generateCaptcha());
  const [errors, setErrors] = useState<Record<string, string>>({});

  function generateCaptcha() {
    return Math.floor(1000 + Math.random() * 9000).toString();
  }

  // Validation functions
  const validatePhone = (phone: string): boolean => {
    const phoneRegex = /^[6-9]\d{9}$/;
    return phoneRegex.test(phone);
  };

  const validateOTP = (otp: string): boolean => {
    const otpRegex = /^\d{6}$/;
    return otpRegex.test(otp);
  };

  const validateParticipantId = (id: string): boolean => {
    // Participant ID format validation (e.g., at least 8 characters alphanumeric)
    return id.length >= 8;
  };

  const handlePhoneLogin = () => {
    setErrors({});
    let newErrors: Record<string, string> = {};

    if (!validatePhone(phoneLogin.phoneNumber)) {
      newErrors.phoneNumber = 'Please enter a valid 10-digit mobile number starting with 6-9';
    }
    if (!phoneLogin.password || phoneLogin.password.length < 8) {
      newErrors.password = 'Please enter a valid password (minimum 8 characters)';
    }
    if (phoneLogin.captcha !== captchaValue) {
      newErrors.captcha = 'Invalid captcha. Please try again.';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    console.log('Phone login clicked', phoneLogin);
    onLogin({ type: 'phone', ...phoneLogin });
  };

  const handleSendOTP = () => {
    setErrors({});
    let newErrors: Record<string, string> = {};

    if (!validatePhone(digilockerLogin.phoneNumber)) {
      newErrors.digiPhoneNumber = 'Please enter a valid 10-digit mobile number starting with 6-9';
    }
    if (!validateParticipantId(digilockerLogin.participantId)) {
      newErrors.participantId = 'Please enter a valid Participant ID (minimum 8 characters)';
    }
    if (!digilockerLogin.state || !digilockerLogin.discom) {
      newErrors.stateDISCOM = 'Please select both State and DISCOM';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    // Simulate sending OTP
    setDigilockerLogin({ ...digilockerLogin, otpSent: true });
    alert(`OTP sent to ${digilockerLogin.phoneNumber}`);
  };

  const handleConnectDigiLocker = () => {
    setErrors({});
    let newErrors: Record<string, string> = {};

    if (!validateOTP(digilockerLogin.otp)) {
      newErrors.otp = 'Please enter a valid 6-digit OTP';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    // Simulate DigiLocker connection
    if (digilockerLogin.otp.length === 6) {
      setDigilockerLogin({ ...digilockerLogin, digilockerConnected: true });
      // Simulate fetching certificate
      setTimeout(() => {
        setDigilockerLogin(prev => ({ ...prev, certificateFetched: true }));
        alert('Digital Verification Certificate fetched successfully!');
        // Auto-login after certificate is fetched
        setTimeout(() => {
          onLogin({ type: 'digilocker', ...digilockerLogin });
        }, 1000);
      }, 1500);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-xl">
        <CardHeader className="text-center">
          <div className="mx-auto w-16 h-16 bg-gradient-to-br from-blue-500 to-green-500 rounded-full flex items-center justify-center mb-4">
            <Zap className="w-8 h-8 text-white" />
          </div>
          <CardTitle className="text-2xl">P2P Energy Trading</CardTitle>
          <CardDescription>Sign in to access your account</CardDescription>
        </CardHeader>

        <CardContent>
          <Tabs defaultValue="phone" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="phone">
                <Phone className="w-4 h-4 mr-2" />
                Phone & Password
              </TabsTrigger>
              <TabsTrigger value="certificate">
                <FileText className="w-4 h-4 mr-2" />
                Certificate
              </TabsTrigger>
            </TabsList>

            {/* Phone Number & Password Login */}
            <TabsContent value="phone" className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="phoneNumber">Phone Number</Label>
                <Input
                  id="phoneNumber"
                  type="tel"
                  placeholder="+91 XXXXXXXXXX"
                  value={phoneLogin.phoneNumber}
                  onChange={(e) => setPhoneLogin({ ...phoneLogin, phoneNumber: e.target.value })}
                />
                <p className="text-xs text-gray-500">Use the phone number registered with DISCOM</p>
                {errors.phoneNumber && <p className="text-red-500 text-xs">{errors.phoneNumber}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter your password"
                  value={phoneLogin.password}
                  onChange={(e) => setPhoneLogin({ ...phoneLogin, password: e.target.value })}
                />
                {errors.password && <p className="text-red-500 text-xs">{errors.password}</p>}
              </div>

              {/* Captcha */}
              <div className="space-y-2">
                <Label htmlFor="captcha">Enter Captcha</Label>
                <div className="flex gap-2 items-center">
                  <div className="bg-gray-100 border-2 border-gray-300 px-4 py-2 rounded font-mono text-lg tracking-widest select-none">
                    {captchaValue}
                  </div>
                  <Input
                    id="captcha"
                    type="text"
                    placeholder="Enter captcha"
                    value={phoneLogin.captcha}
                    onChange={(e) => setPhoneLogin({ ...phoneLogin, captcha: e.target.value })}
                    className="flex-1"
                  />
                </div>
                {errors.captcha && <p className="text-red-500 text-xs">{errors.captcha}</p>}
              </div>

              <Button 
                className="w-full" 
                onClick={handlePhoneLogin}
                disabled={!phoneLogin.phoneNumber || !phoneLogin.password || !phoneLogin.captcha}
              >
                <Lock className="w-4 h-4 mr-2" />
                Sign In
              </Button>

              <div className="text-center">
                <Button variant="link" className="text-sm">
                  Forgot Password?
                </Button>
              </div>
            </TabsContent>

            {/* Digital Verification Certificate Login */}
            <TabsContent value="certificate" className="space-y-4 mt-4">
              <Alert className="bg-gradient-to-r from-indigo-50 to-purple-50 border-indigo-200">
                <Folder className="h-4 w-4 text-indigo-600" />
                <AlertDescription className="text-indigo-900 text-sm">
                  <strong>DigiLocker Authentication</strong>
                  <br />
                  Sign in using your Digital Verification Certificate issued by DISCOM and stored in DigiLocker.
                </AlertDescription>
              </Alert>

              {!digilockerLogin.otpSent && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="state">State</Label>
                    <Select
                      id="state"
                      value={digilockerLogin.state}
                      onValueChange={(value) => setDigilockerLogin({ ...digilockerLogin, state: value })}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select your state" />
                      </SelectTrigger>
                      <SelectContent>
                        {states.map(state => (
                          <SelectItem key={state} value={state}>{state}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.stateDISCOM && <p className="text-red-500 text-xs">{errors.stateDISCOM}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="discom">DISCOM</Label>
                    <Select
                      id="discom"
                      value={digilockerLogin.discom}
                      onValueChange={(value) => setDigilockerLogin({ ...digilockerLogin, discom: value })}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select your DISCOM" />
                      </SelectTrigger>
                      <SelectContent>
                        {discomsByState[digilockerLogin.state]?.map(discom => (
                          <SelectItem key={discom} value={discom}>{discom}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.stateDISCOM && <p className="text-red-500 text-xs">{errors.stateDISCOM}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="participantId">Participant ID</Label>
                    <Input
                      id="participantId"
                      type="text"
                      placeholder="Enter your Participant ID"
                      value={digilockerLogin.participantId}
                      onChange={(e) => setDigilockerLogin({ ...digilockerLogin, participantId: e.target.value })}
                    />
                    <p className="text-xs text-gray-500">Issued by DISCOM after registration approval</p>
                    {errors.participantId && <p className="text-red-500 text-xs">{errors.participantId}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="certPhoneNumber">Registered Phone Number</Label>
                    <Input
                      id="certPhoneNumber"
                      type="tel"
                      placeholder="+91 XXXXXXXXXX"
                      value={digilockerLogin.phoneNumber}
                      onChange={(e) => setDigilockerLogin({ ...digilockerLogin, phoneNumber: e.target.value })}
                    />
                    <p className="text-xs text-gray-500">Phone number registered with DISCOM</p>
                    {errors.digiPhoneNumber && <p className="text-red-500 text-xs">{errors.digiPhoneNumber}</p>}
                  </div>

                  <Button 
                    className="w-full bg-indigo-600 hover:bg-indigo-700" 
                    onClick={handleSendOTP}
                    disabled={!digilockerLogin.participantId || !digilockerLogin.phoneNumber}
                  >
                    <Shield className="w-4 h-4 mr-2" />
                    Send OTP
                  </Button>
                </>
              )}

              {digilockerLogin.otpSent && !digilockerLogin.digilockerConnected && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="otp">Enter OTP</Label>
                    <Input
                      id="otp"
                      type="text"
                      placeholder="Enter 6-digit OTP"
                      maxLength={6}
                      value={digilockerLogin.otp}
                      onChange={(e) => setDigilockerLogin({ ...digilockerLogin, otp: e.target.value.replace(/\D/g, '') })}
                    />
                    <p className="text-xs text-gray-500">OTP sent to {digilockerLogin.phoneNumber}</p>
                    {errors.otp && <p className="text-red-500 text-xs">{errors.otp}</p>}
                  </div>

                  <Button 
                    className="w-full bg-purple-600 hover:bg-purple-700" 
                    onClick={handleConnectDigiLocker}
                    disabled={digilockerLogin.otp.length !== 6}
                  >
                    <Folder className="w-4 h-4 mr-2" />
                    Connect DigiLocker & Fetch Certificate
                  </Button>

                  <Button 
                    variant="outline"
                    className="w-full"
                    onClick={handleSendOTP}
                  >
                    Resend OTP
                  </Button>
                </div>
              )}

              {digilockerLogin.digilockerConnected && (
                <div className="space-y-3">
                  <Alert className="bg-blue-50 border-blue-200">
                    <Folder className="h-4 w-4 text-blue-600" />
                    <AlertDescription className="text-blue-900 text-sm">
                      <strong>DigiLocker Connected</strong>
                      <br />
                      Fetching your Digital Verification Certificate from DISCOM...
                    </AlertDescription>
                  </Alert>

                  {digilockerLogin.certificateFetched && (
                    <Alert className="bg-green-50 border-green-200">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      <AlertDescription className="text-green-900 text-sm">
                        <strong>Certificate Verified!</strong>
                        <br />
                        Digital Verification Certificate fetched successfully. Signing you in...
                      </AlertDescription>
                    </Alert>
                  )}
                </div>
              )}
            </TabsContent>
          </Tabs>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Don't have an account?{' '}
              <Button variant="link" className="p-0" onClick={onRegister}>
                Register here
              </Button>
            </p>
          </div>

          {/* Demo Mode Button */}
          <div className="mt-4">
            <Button 
              variant="outline" 
              className="w-full"
              onClick={() => {
                console.log('Demo mode clicked');
                onLogin({ type: 'demo', phoneNumber: '+91 9876543210' });
              }}
            >
              Quick Demo Login
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
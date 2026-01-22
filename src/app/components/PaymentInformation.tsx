import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/app/components/ui/card";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { Label } from "@/app/components/ui/label";
import { Badge } from "@/app/components/ui/badge";
import {
  CreditCard,
  Building2,
  Plus,
  Edit,
  Trash2,
  Shield,
  Info,
  Clock,
  CheckCircle2,
  AlertCircle,
  IndianRupee,
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/app/components/ui/alert";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/app/components/ui/dialog";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/app/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/app/components/ui/table";

interface PaymentInformationProps {
  userData: any;
}

interface PaymentMethod {
  id: string;
  type: "bank" | "upi" | "card";
  isDefault: boolean;
  details: any;
  status: "active" | "pending" | "failed";
}

interface SecurityMandateTransaction {
  id: string;
  date: string;
  type: "hold" | "release" | "adjustment";
  amount: number;
  capacity: string;
  status: "completed" | "pending" | "failed" | "revoked";
  reference: string;
  description: string;
}

interface MandateStatus {
  exists: boolean;
  status: "active" | "revoked" | "pending" | "none";
  amount: number;
}

export function PaymentInformation({ userData }: PaymentInformationProps) {
  const isProsumer = userData?.userType?.includes("Seller");
  const userCapacity = userData?.capacity || 5; // in kW

  // Mandate calculation parameters
  const mandateRatePerKWh = 5; // ₹5 per kWh
  const cufPercentage = 20; // 20% Capacity Utilization Factor
  const billingSettlementDays = 7; // 7 days for billing settlement

  // Calculate mandate amount based on new formula:
  // Mandate Amount = (Mandate Rate/kWh) × (Daily Generation at 20% CUF) × (Billing Settlement Days)
  const averageGeneration = userCapacity * (cufPercentage / 100); // kW average generation
  const dailyGeneration = averageGeneration * 24; // kWh per day
  const totalSecurityAmount = Math.round(
    mandateRatePerKWh * dailyGeneration * billingSettlementDays,
  );
  const currentHoldAmount = totalSecurityAmount;
  const availableCredit = totalSecurityAmount - currentHoldAmount;

  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([
    {
      id: "1",
      type: "bank",
      isDefault: true,
      status: "active",
      details: {
        accountName: "John Doe",
        accountNumber: "****5678",
        ifsc: "HDFC0001234",
        bankName: "HDFC Bank",
      },
    },
    {
      id: "2",
      type: "upi",
      isDefault: false,
      status: "active",
      details: {
        upiId: "user@oksbi",
      },
    },
  ]);

  // Updated: No active mandate by default to show creation flow
  const [securityMandateTransactions, setSecurityMandateTransactions] =
    useState<SecurityMandateTransaction[]>([
      {
        id: "SM001",
        date: "2025-01-10 09:15 AM",
        type: "hold",
        amount: 840,
        capacity: "5 kW",
        status: "revoked",
        reference: "MND-2025-001",
        description: "Previous mandate revoked by DISCOM due to policy update",
      },
    ]);

  const [isAddingPayment, setIsAddingPayment] = useState(false);
  const [newPaymentType, setNewPaymentType] = useState<"bank" | "upi" | "card">(
    "bank",
  );
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Mandate creation flow states
  const [showMandateCreation, setShowMandateCreation] = useState(false);
  const [mandateStep, setMandateStep] = useState(1);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState("");
  const [mandateProcessing, setMandateProcessing] = useState(false);

  // New payment method form state
  const [newPaymentData, setNewPaymentData] = useState({
    accountName: "",
    accountNumber: "",
    ifsc: "",
    bankName: "",
    upiId: "",
    cardNumber: "",
    expiry: "",
    cvv: "",
  });

  // Check mandate status
  const getMandateStatus = (): MandateStatus => {
    const hasActiveMandate = securityMandateTransactions.some(
      (t) =>
        t.status === "completed" &&
        (t.type === "hold" || t.type === "adjustment"),
    );
    const hasRevokedMandate = securityMandateTransactions.some(
      (t) => t.status === "revoked",
    );

    if (hasRevokedMandate && !hasActiveMandate) {
      return { exists: false, status: "revoked", amount: totalSecurityAmount };
    } else if (!hasActiveMandate) {
      return { exists: false, status: "none", amount: totalSecurityAmount };
    } else {
      return { exists: true, status: "active", amount: totalSecurityAmount };
    }
  };

  const mandateStatus = getMandateStatus();

  // Validation functions
  const validateBankAccount = (): boolean => {
    let newErrors: Record<string, string> = {};

    if (!newPaymentData.accountName || newPaymentData.accountName.length < 3) {
      newErrors.accountName = "Please enter a valid account holder name";
    }
    if (
      !newPaymentData.accountNumber ||
      !/^\d{9,18}$/.test(newPaymentData.accountNumber)
    ) {
      newErrors.accountNumber =
        "Please enter a valid account number (9-18 digits)";
    }
    if (
      !newPaymentData.ifsc ||
      !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(newPaymentData.ifsc.toUpperCase())
    ) {
      newErrors.ifsc = "Please enter a valid IFSC code (e.g., HDFC0001234)";
    }
    if (!newPaymentData.bankName || newPaymentData.bankName.length < 3) {
      newErrors.bankName = "Please enter a valid bank name";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateUPI = (): boolean => {
    let newErrors: Record<string, string> = {};

    if (
      !newPaymentData.upiId ||
      !/^[\w.-]+@[\w.-]+$/.test(newPaymentData.upiId)
    ) {
      newErrors.upiId = "Please enter a valid UPI ID (e.g., user@oksbi)";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateCard = (): boolean => {
    let newErrors: Record<string, string> = {};

    if (
      !newPaymentData.cardNumber ||
      !/^\d{16}$/.test(newPaymentData.cardNumber.replace(/\s/g, ""))
    ) {
      newErrors.cardNumber = "Please enter a valid 16-digit card number";
    }
    if (
      !newPaymentData.expiry ||
      !/^(0[1-9]|1[0-2])\/\d{2}$/.test(newPaymentData.expiry)
    ) {
      newErrors.expiry = "Please enter expiry in MM/YY format";
    }
    if (!newPaymentData.cvv || !/^\d{3,4}$/.test(newPaymentData.cvv)) {
      newErrors.cvv = "Please enter a valid CVV (3-4 digits)";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleAddPaymentMethod = () => {
    let isValid = false;

    if (newPaymentType === "bank") {
      isValid = validateBankAccount();
    } else if (newPaymentType === "upi") {
      isValid = validateUPI();
    } else if (newPaymentType === "card") {
      isValid = validateCard();
    }

    if (!isValid) return;

    // Add payment method
    const newMethod: PaymentMethod = {
      id: String(paymentMethods.length + 1),
      type: newPaymentType,
      isDefault: paymentMethods.length === 0,
      status: "active",
      details:
        newPaymentType === "bank"
          ? {
              accountName: newPaymentData.accountName,
              accountNumber: "****" + newPaymentData.accountNumber.slice(-4),
              ifsc: newPaymentData.ifsc,
              bankName: newPaymentData.bankName,
            }
          : newPaymentType === "upi"
            ? {
                upiId: newPaymentData.upiId,
              }
            : {
                cardNumber: "****" + newPaymentData.cardNumber.slice(-4),
                expiry: newPaymentData.expiry,
              },
    };

    setPaymentMethods([...paymentMethods, newMethod]);
    setIsAddingPayment(false);
    setNewPaymentData({
      accountName: "",
      accountNumber: "",
      ifsc: "",
      bankName: "",
      upiId: "",
      cardNumber: "",
      expiry: "",
      cvv: "",
    });
    alert("Payment method added successfully!");
  };

  const handleCreateMandate = () => {
    setShowMandateCreation(true);
    setMandateStep(1);
  };

  const handleMandateNextStep = () => {
    if (mandateStep === 1 && !selectedPaymentMethod) {
      setSelectedPaymentMethod("");
    }

    if (mandateStep < 3) {
      setMandateStep(mandateStep + 1);
    } else {
      // Process mandate
      handleProcessMandate();
    }
  };

  const handleProcessMandate = () => {
    setMandateProcessing(true);

    // Simulate payment gateway redirect and mandate authorization
    setTimeout(() => {
      const newTransaction: SecurityMandateTransaction = {
        id: `SM${String(securityMandateTransactions.length + 1).padStart(3, "0")}`,
        date: new Date().toLocaleString(),
        type: "hold",
        amount: totalSecurityAmount,
        capacity: `${userCapacity} kW`,
        status: "completed",
        reference: `MND-2025-${String(securityMandateTransactions.length + 1).padStart(3, "0")}`,
        description: "Security mandate created and amount blocked successfully",
      };

      setSecurityMandateTransactions([
        newTransaction,
        ...securityMandateTransactions,
      ]);
      setMandateProcessing(false);
      setShowMandateCreation(false);
      setMandateStep(1);
      alert(
        "Mandate created successfully! Amount has been blocked from your bank account.",
      );
    }, 3000);
  };

  const setDefaultPayment = (id: string) => {
    setPaymentMethods(
      paymentMethods.map((method) => ({
        ...method,
        isDefault: method.id === id,
      })),
    );
  };

  const deletePaymentMethod = (id: string) => {
    const method = paymentMethods.find((m) => m.id === id);

    if (method && method.isDefault && paymentMethods.length > 1) {
      const confirmDelete = window.confirm(
        "This is your default payment method. Deleting it will automatically set another method as default. Do you want to continue?",
      );
      if (!confirmDelete) return;

      // Set another method as default before deleting
      const remainingMethods = paymentMethods.filter((m) => m.id !== id);
      const newPaymentMethods = remainingMethods.map((m, index) => ({
        ...m,
        isDefault: index === 0,
      }));
      setPaymentMethods(newPaymentMethods);
    } else {
      setPaymentMethods(paymentMethods.filter((method) => method.id !== id));
    }
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "completed":
      case "active":
        return "default";
      case "pending":
        return "secondary";
      case "failed":
        return "destructive";
      default:
        return "outline";
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case "hold":
        return "text-orange-600 bg-orange-100";
      case "release":
        return "text-green-600 bg-green-100";
      case "adjustment":
        return "text-blue-600 bg-blue-100";
      default:
        return "text-gray-600 bg-gray-100";
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex lg:items-center space-x-2">
              <CreditCard className="w-6 h-6 text-blue-600" />
              <div>
                <CardTitle>Payment Information</CardTitle>
                <CardDescription>
                  Manage payment methods and security mandate
                </CardDescription>
              </div>
            </div>
          </div>
        </CardHeader>
      </Card>

      <Alert>
        <Shield className="h-4 w-4" />
        <AlertTitle>Secure Payments</AlertTitle>
        <AlertDescription>
          All payment information is encrypted and securely stored. We never
          share your financial details with third parties without your consent.
        </AlertDescription>
      </Alert>

      {/* SECTION 1: Payment Methods - First section to be fulfilled */}
      <Card>
        <CardHeader>
          <div className="sm:flex space-y-2 sm:space-y-0 items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <CardTitle>Payment Methods</CardTitle>
                <Badge variant="outline" className="text-xs">
                  Step 1
                </Badge>
              </div>
              <CardDescription>
                Add and manage your payment methods for transactions
              </CardDescription>
            </div>
            <Dialog open={isAddingPayment} onOpenChange={setIsAddingPayment}>
              <DialogTrigger asChild>
                <Button size="sm" className="cursor-pointer">
                  <Plus className="w-4 h-4 lg:mr-2" />
                  Add Method
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add Payment Method</DialogTitle>
                  <DialogDescription>
                    Add a new payment method for transactions and mandate
                  </DialogDescription>
                </DialogHeader>
                <Tabs
                  value={newPaymentType}
                  onValueChange={(v) => setNewPaymentType(v as any)}
                >
                  <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="bank">Bank Account</TabsTrigger>
                    <TabsTrigger value="upi">UPI</TabsTrigger>
                    <TabsTrigger value="card">Card</TabsTrigger>
                  </TabsList>

                  <TabsContent value="bank" className="space-y-4">
                    <div>
                      <Label htmlFor="accountName">Account Holder Name</Label>
                      <Input
                        id="accountName"
                        placeholder="Enter account holder name"
                        className="mt-2"
                        value={newPaymentData.accountName}
                        onChange={(e) =>
                          setNewPaymentData({
                            ...newPaymentData,
                            accountName: e.target.value,
                          })
                        }
                      />
                      {errors.accountName && (
                        <p className="text-red-500 text-sm mt-1">
                          {errors.accountName}
                        </p>
                      )}
                    </div>
                    <div>
                      <Label htmlFor="accountNumber">Account Number</Label>
                      <Input
                        id="accountNumber"
                        placeholder="Enter account number"
                        className="mt-2"
                        value={newPaymentData.accountNumber}
                        onChange={(e) =>
                          setNewPaymentData({
                            ...newPaymentData,
                            accountNumber: e.target.value,
                          })
                        }
                      />
                      {errors.accountNumber && (
                        <p className="text-red-500 text-sm mt-1">
                          {errors.accountNumber}
                        </p>
                      )}
                    </div>
                    <div>
                      <Label htmlFor="ifsc">IFSC Code</Label>
                      <Input
                        id="ifsc"
                        placeholder="Enter IFSC code"
                        className="mt-2"
                        value={newPaymentData.ifsc}
                        onChange={(e) =>
                          setNewPaymentData({
                            ...newPaymentData,
                            ifsc: e.target.value.toUpperCase(),
                          })
                        }
                      />
                      {errors.ifsc && (
                        <p className="text-red-500 text-sm mt-1">
                          {errors.ifsc}
                        </p>
                      )}
                    </div>
                    <div>
                      <Label htmlFor="bankName">Bank Name</Label>
                      <Input
                        id="bankName"
                        placeholder="Enter bank name"
                        className="mt-2"
                        value={newPaymentData.bankName}
                        onChange={(e) =>
                          setNewPaymentData({
                            ...newPaymentData,
                            bankName: e.target.value,
                          })
                        }
                      />
                      {errors.bankName && (
                        <p className="text-red-500 text-sm mt-1">
                          {errors.bankName}
                        </p>
                      )}
                    </div>
                  </TabsContent>

                  <TabsContent value="upi" className="space-y-4">
                    <div>
                      <Label htmlFor="upiId">UPI ID</Label>
                      <Input
                        id="upiId"
                        placeholder="yourname@upi"
                        className="mt-2"
                        value={newPaymentData.upiId}
                        onChange={(e) =>
                          setNewPaymentData({
                            ...newPaymentData,
                            upiId: e.target.value,
                          })
                        }
                      />
                      {errors.upiId && (
                        <p className="text-red-500 text-sm mt-1">
                          {errors.upiId}
                        </p>
                      )}
                    </div>
                  </TabsContent>

                  <TabsContent value="card" className="space-y-4">
                    <div>
                      <Label htmlFor="cardNumber">Card Number</Label>
                      <Input
                        id="cardNumber"
                        placeholder="1234 5678 9012 3456"
                        className="mt-2"
                        value={newPaymentData.cardNumber}
                        onChange={(e) =>
                          setNewPaymentData({
                            ...newPaymentData,
                            cardNumber: e.target.value,
                          })
                        }
                      />
                      {errors.cardNumber && (
                        <p className="text-red-500 text-sm mt-1">
                          {errors.cardNumber}
                        </p>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="expiry">Expiry Date</Label>
                        <Input
                          id="expiry"
                          placeholder="MM/YY"
                          className="mt-2"
                          value={newPaymentData.expiry}
                          onChange={(e) =>
                            setNewPaymentData({
                              ...newPaymentData,
                              expiry: e.target.value,
                            })
                          }
                        />
                        {errors.expiry && (
                          <p className="text-red-500 text-sm mt-1">
                            {errors.expiry}
                          </p>
                        )}
                      </div>
                      <div>
                        <Label htmlFor="cvv">CVV</Label>
                        <Input
                          id="cvv"
                          placeholder="123"
                          type="password"
                          className="mt-2"
                          value={newPaymentData.cvv}
                          onChange={(e) =>
                            setNewPaymentData({
                              ...newPaymentData,
                              cvv: e.target.value,
                            })
                          }
                        />
                        {errors.cvv && (
                          <p className="text-red-500 text-sm mt-1">
                            {errors.cvv}
                          </p>
                        )}
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>

                <div className="flex justify-end gap-3 mt-4">
                  <Button
                    variant="outline"
                    onClick={() => setIsAddingPayment(false)}
                  >
                    Cancel
                  </Button>
                  <Button onClick={handleAddPaymentMethod}>
                    Add Payment Method
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {paymentMethods.length === 0 && (
            <Alert className="bg-amber-50 border-amber-200">
              <AlertCircle className="h-4 w-4 text-amber-600" />
              <AlertTitle className="text-amber-900">
                No Payment Methods Added
              </AlertTitle>
              <AlertDescription className="text-amber-800">
                Please add at least one payment method to proceed with mandate
                creation and trading.
              </AlertDescription>
            </Alert>
          )}

          {paymentMethods.map((method) => (
            <div key={method.id} className="p-4 border rounded-lg">
              <div className="sm:flex items-start  justify-between">
                <div className="flex items-start space-x-3">
                  <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                    {method.type === "bank" && (
                      <Building2 className="w-6 h-6 text-gray-600" />
                    )}
                    {method.type === "upi" && (
                      <CreditCard className="w-6 h-6 text-gray-600" />
                    )}
                    {method.type === "card" && (
                      <CreditCard className="w-6 h-6 text-gray-600" />
                    )}
                  </div>
                  <div className="flex-1 ">
                    <div className="flex items-center space-x-2">
                      <p className="font-semibold">
                        {method.type === "bank" && "Bank Account"}
                        {method.type === "upi" && "UPI"}
                        {method.type === "card" && "Credit/Debit Card"}
                      </p>
                      {method.isDefault && (
                        <Badge variant="default" className="text-xs">
                          Default
                        </Badge>
                      )}
                      <Badge
                        variant={getStatusBadgeVariant(method.status)}
                        className="text-xs"
                      >
                        {method.status}
                      </Badge>
                    </div>
                    {method.type === "bank" && (
                      <div className="text-sm text-gray-600 mt-1">
                        <p>{method.details.bankName}</p>
                        <p>Account: {method.details.accountNumber}</p>
                        <p>IFSC: {method.details.ifsc}</p>
                      </div>
                    )}
                    {method.type === "upi" && (
                      <p className="text-sm text-gray-600 mt-1">
                        {method.details.upiId}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center ml-12  gap-2">
                  {!method.isDefault && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setDefaultPayment(method.id)}
                    >
                      Set Default
                    </Button>
                  )}
                  <Button variant="ghost" size="icon">
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => deletePaymentMethod(method.id)}
                    className="cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4 text-red-600" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* SECTION 2: Security Mandate Creation - Second section for Prosumers */}
      {isProsumer && !mandateStatus.exists && (
        <Card className="border-red-200 bg-red-50">
          <CardHeader>
            <div className="flex items-center gap-2">
              <CardTitle className="text-red-900">
                Create Security Amount Mandate
              </CardTitle>
              <Badge variant="destructive" className="text-xs">
                Step 2 - Required
              </Badge>
            </div>
            <CardDescription className="text-red-800">
              {mandateStatus.status === "revoked"
                ? "Your previous mandate was revoked by DISCOM. Create a new mandate to continue trading."
                : "Create a security mandate to start trading on the P2P Energy Trading Platform."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Alert className="mb-4 bg-red-100 border-red-300">
              <AlertCircle className="h-4 w-4 text-red-700" />
              <AlertTitle className="text-red-900">Action Required</AlertTitle>
              <AlertDescription className="text-red-800">
                A security amount of{" "}
                <strong>₹{totalSecurityAmount.toLocaleString()}</strong> will be
                blocked from your bank account. This is mandatory for all energy
                producers (Prosumers) to participate in P2P trading.
              </AlertDescription>
            </Alert>

            <div className="border-2 border-red-300 rounded-lg p-5 bg-white space-y-3 mb-4">
              <h4 className="font-semibold text-red-900">
                Quick Calculation Preview
              </h4>
              <div className="grid sm:grid-cols-2 gap-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Capacity:</span>
                  <span className="font-semibold">{userCapacity} kW</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">CUF:</span>
                  <span className="font-semibold">{cufPercentage}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Daily Generation:</span>
                  <span className="font-semibold">
                    {dailyGeneration.toFixed(2)} kWh
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Settlement Days:</span>
                  <span className="font-semibold">
                    {billingSettlementDays} days
                  </span>
                </div>
              </div>
              <div className="flex justify-between py-2 bg-red-100 rounded px-3 mt-2">
                <span className="font-bold text-red-900">Mandate Amount:</span>
                <span className="font-bold text-xl text-red-900">
                  ₹{totalSecurityAmount.toLocaleString()}
                </span>
              </div>
            </div>

            <Button
              className="w-full bg-red-600 cursor-pointer hover:bg-red-700"
              size="lg"
              onClick={handleCreateMandate}
            >
              <Shield className="w-5 h-5 mr-2" />
              Create Security Mandate Now
            </Button>
          </CardContent>
        </Card>
      )}

      {/* SECTION 3: Security Mandate Summary - Third section (if mandate exists) */}
      {isProsumer && mandateStatus.exists && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <CardTitle className="flex items-center space-x-2">
                <Shield className="w-5 h-5 text-green-600" />
                <span>Security Amount Mandate Summary</span>
              </CardTitle>
              <Badge variant="default" className="text-xs bg-green-600">
                Active
              </Badge>
            </div>
            <CardDescription>
              Security amount held based on your registered energy trading
              capacity
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <Alert className="bg-blue-50 border-blue-200">
              <Info className="h-4 w-4 text-blue-600" />
              <AlertTitle className="text-blue-900">
                About Security Mandate
              </AlertTitle>
              <AlertDescription className="text-blue-800">
                A security amount of <strong>₹{mandateRatePerKWh}/kWh</strong>{" "}
                is held as a mandate based on your registered energy capacity
                and daily generation. This amount remains on hold and will be
                released when you deregister from the platform or reduce your
                capacity.
              </AlertDescription>
            </Alert>

            {/* Mandate Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-5 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-lg text-white">
                <p className="text-sm opacity-90">Registered Capacity</p>
                <p className="text-3xl font-bold mt-2">{userCapacity} kW</p>
                <p className="text-xs opacity-75 mt-2">Solar panel capacity</p>
              </div>

              <div className="p-5 bg-gradient-to-br from-orange-500 to-red-600 rounded-lg text-white">
                <p className="text-sm opacity-90">Security Amount Held</p>
                <p className="text-3xl font-bold mt-2">
                  ₹{currentHoldAmount.toLocaleString()}
                </p>
                <p className="text-xs opacity-75 mt-2">
                  @ ₹{mandateRatePerKWh}/kWh
                </p>
              </div>

              <div className="p-5 bg-gradient-to-br from-green-500 to-teal-600 rounded-lg text-white">
                <p className="text-sm opacity-90">Available Credit</p>
                <p className="text-3xl font-bold mt-2">
                  ₹{availableCredit.toLocaleString()}
                </p>
                <p className="text-xs opacity-75 mt-2">After mandate hold</p>
              </div>
            </div>

            {/* Mandate Details */}
            <div className="border rounded-lg p-4 space-y-3">
              <h4 className="font-semibold text-sm flex items-center gap-2">
                <IndianRupee className="w-4 h-4" />
                Mandate Calculation
              </h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between py-2 border-b">
                  <span className="text-gray-600">Rate per kWh:</span>
                  <span className="font-semibold">₹{mandateRatePerKWh}</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="text-gray-600">Daily Generation:</span>
                  <span className="font-semibold">
                    {dailyGeneration.toFixed(2)} kWh
                  </span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="text-gray-600">Settlement Period:</span>
                  <span className="font-semibold">
                    {billingSettlementDays} days
                  </span>
                </div>
                <div className="flex justify-between py-2 bg-gray-50 rounded px-2">
                  <span className="font-semibold">Total Security Amount:</span>
                  <span className="font-bold text-lg">
                    ₹{totalSecurityAmount.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            <div className="sm:flex space-y-4 sm:space-y-0 gap-3">
              <Button variant="outline" className="flex-1">
                <Info className="w-4 h-4 mr-2" />
                View Mandate Terms
              </Button>
              <Button variant="outline" className="flex-1">
                Request Capacity Update
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* SECTION 4: Security Mandate Transaction History - Fourth section */}
      {isProsumer && (
        <Card>
          <CardHeader>
            <div className="sm:flex items-center space-y-2 sm:space-y-0 gap-2">
              <CardTitle className="flex items-center space-x-2">
                <Clock className="w-5 h-5" />
                <span>Security Mandate Transaction History</span>
              </CardTitle>
              <Badge variant="outline" className="text-xs">
                Transaction Log
              </Badge>
            </div>
            <CardDescription>
              All transactions related to security amount mandate
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date & Time</TableHead>
                    <TableHead>Reference</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Capacity</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Description</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {securityMandateTransactions.map((transaction) => (
                    <TableRow key={transaction.id}>
                      <TableCell className="font-medium text-sm">
                        {transaction.date}
                      </TableCell>
                      <TableCell className="text-sm text-gray-600">
                        {transaction.reference}
                      </TableCell>
                      <TableCell>
                        <Badge
                          className={`text-xs ${getTypeColor(transaction.type)}`}
                        >
                          {transaction.type}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm font-semibold">
                        {transaction.capacity}
                      </TableCell>
                      <TableCell className="font-semibold">
                        <span
                          className={
                            transaction.type === "release"
                              ? "text-green-600"
                              : transaction.type === "hold"
                                ? "text-orange-600"
                                : "text-blue-600"
                          }
                        >
                          {transaction.type === "release" ? "+" : "-"}₹
                          {transaction.amount.toLocaleString()}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={getStatusBadgeVariant(transaction.status)}
                          className="text-xs"
                        >
                          {transaction.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-gray-600 max-w-xs">
                        {transaction.description}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            <div className="mt-4 flex justify-between items-center">
              <p className="text-sm text-gray-600">
                Showing {securityMandateTransactions.length} transactions
              </p>
              <Button variant="outline" size="sm">
                Export History
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Mandate Creation Dialog */}
      <Dialog open={showMandateCreation} onOpenChange={setShowMandateCreation}>
        <DialogContent className="max-w-2xl h-[90vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>Create Security Amount Mandate</DialogTitle>
            <DialogDescription>
              Step {mandateStep} of 3 - Set up your security mandate
            </DialogDescription>
          </DialogHeader>


          <div className="flex-1 overflow-y-auto space-y-6 pr-2 ">
            {/* Step 1: Review Mandate Amount */}
            {mandateStep === 1 && (
              <div className="space-y-4">
                <Alert className="bg-blue-50 border-blue-200">
                  <Info className="h-4 w-4 text-blue-600" />
                  <AlertTitle className="text-blue-900">
                    Security Mandate Required
                  </AlertTitle>
                  <AlertDescription className="text-blue-800">
                    DISCOM requires a security amount to be blocked from your
                    bank account as a mandate. This amount will be held but not
                    debited.
                  </AlertDescription>
                </Alert>

                <div className="border-2 border-blue-500 rounded-lg p-6 bg-gradient-to-br from-blue-50 to-indigo-50">
                  <h3 className="font-semibold text-lg mb-4">
                    Mandate Amount Breakdown
                  </h3>
                  <div className="space-y-3">
                    <div className="flex justify-between py-2 border-b">
                      <span className="text-gray-700">
                        Registered Capacity:
                      </span>
                      <span className="font-bold text-lg">
                        {userCapacity} kW
                      </span>
                    </div>
                    <div className="flex justify-between py-2 border-b">
                      <span className="text-gray-700">
                        Capacity Utilization Factor (CUF):
                      </span>
                      <span className="font-bold text-lg">
                        {cufPercentage}%
                      </span>
                    </div>
                    <div className="flex justify-between py-2 border-b">
                      <span className="text-gray-700">Average Generation:</span>
                      <span className="font-bold text-lg">
                        {averageGeneration.toFixed(2)} kW
                      </span>
                    </div>
                    <div className="flex justify-between py-2 border-b">
                      <span className="text-gray-700">
                        Daily Generation (24 hrs):
                      </span>
                      <span className="font-bold text-lg">
                        {dailyGeneration.toFixed(2)} kWh
                      </span>
                    </div>
                    <div className="flex justify-between py-2 border-b">
                      <span className="text-gray-700">
                        Mandate Rate per kWh:
                      </span>
                      <span className="font-bold text-lg">
                        ₹{mandateRatePerKWh}
                      </span>
                    </div>
                    <div className="flex justify-between py-2 border-b">
                      <span className="text-gray-700">
                        Billing Settlement Days:
                      </span>
                      <span className="font-bold text-lg">
                        {billingSettlementDays} days
                      </span>
                    </div>
                    <div className="flex justify-between py-3 bg-blue-100 rounded px-3">
                      <div>
                        <span className="font-bold text-blue-900 block">
                          Total Mandate Amount:
                        </span>
                        <span className="text-xs text-blue-700">
                          ({mandateRatePerKWh} × {dailyGeneration.toFixed(2)} ×{" "}
                          {billingSettlementDays})
                        </span>
                      </div>
                      <span className="font-bold text-2xl text-blue-900">
                        ₹{totalSecurityAmount.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>

                <Alert className="bg-amber-50 border-amber-200">
                  <AlertCircle className="h-4 w-4 text-amber-600" />
                  <AlertDescription className="text-amber-900 text-sm">
                    <strong>Important:</strong> This amount will be blocked (on
                    hold) in your bank account but NOT debited. It will be
                    released when you deregister from the platform or reduce
                    your capacity.
                  </AlertDescription>
                </Alert>
              </div>
            )}

            {/* Step 2: Select Payment Method */}
            {mandateStep === 2 && (
              <div className="lg:space-y-4 space-y-2">
                <h3 className="font-semibold text-lg">
                  Select Payment Method for Mandate
                </h3>
                <p className="text-sm text-gray-600">
                  Choose the bank account for blocking the mandate amount
                </p>

                {paymentMethods.length === 0 && (
                  <Alert className="bg-red-50 border-red-200">
                    <AlertCircle className="h-4 w-4 text-red-600" />
                    <AlertDescription className="text-red-800">
                      No payment methods available. Please add a payment method
                      first.
                    </AlertDescription>
                  </Alert>
                )}

                <div className="space-y-3">
                  {paymentMethods
                    .filter((m) => m.type === "bank")
                    .map((method) => (
                      <div
                        key={method.id}
                        className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                          selectedPaymentMethod === method.id
                            ? "border-blue-500 bg-blue-50"
                            : "border-gray-200 hover:border-blue-300"
                        }`}
                        onClick={() => setSelectedPaymentMethod(method.id)}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                              <Building2 className="w-6 h-6 text-gray-600" />
                            </div>
                            <div>
                              <p className="font-semibold">
                                {method.details.bankName}
                              </p>
                              <p className="text-sm text-gray-600">
                                Account: {method.details.accountNumber}
                              </p>
                              <p className="text-xs text-gray-500">
                                IFSC: {method.details.ifsc}
                              </p>
                            </div>
                          </div>
                          <div
                            className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                              selectedPaymentMethod === method.id
                                ? "border-blue-500 bg-blue-500"
                                : "border-gray-300"
                            }`}
                          >
                            {selectedPaymentMethod === method.id && (
                              <div className="w-3 h-3 bg-white rounded-full"></div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                </div>

                {paymentMethods.filter((m) => m.type === "bank").length ===
                  0 && (
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => {
                      setShowMandateCreation(false);
                      setIsAddingPayment(true);
                    }}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add Bank Account
                  </Button>
                )}
              </div>
            )}

            {/* Step 3: Payment Gateway Redirect */}
            {mandateStep === 3 && (
              <div className="space-y-4">
                {!mandateProcessing ? (
                  <>
                    <Alert className="bg-green-50 border-green-200">
                      <CheckCircle2 className="h-4 w-4 text-green-600" />
                      <AlertTitle className="text-green-900">
                        Ready to Authorize Mandate
                      </AlertTitle>
                      <AlertDescription className="text-green-800">
                        You will be redirected to your bank's payment gateway to
                        authorize the mandate.
                      </AlertDescription>
                    </Alert>

                    <div className="border rounded-lg p-5 bg-gray-50 space-y-3">
                      <h4 className="font-semibold">Mandate Summary</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Mandate Amount:</span>
                          <span className="font-bold">
                            ₹{totalSecurityAmount.toLocaleString()}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Bank Account:</span>
                          <span className="font-semibold">
                            {paymentMethods.find(
                              (m) => m.id === selectedPaymentMethod,
                            )?.details.bankName || "Not Selected"}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Action:</span>
                          <span className="font-semibold text-orange-600">
                            Amount will be blocked (on hold)
                          </span>
                        </div>
                      </div>
                    </div>

                    <Alert className="bg-amber-50 border-amber-200">
                      <Shield className="h-4 w-4 text-amber-600" />
                      <AlertDescription className="text-amber-900 text-sm">
                        <strong>Secure Transaction:</strong> You'll be
                        redirected to your bank's secure payment gateway. Your
                        banking credentials are NOT shared with us.
                      </AlertDescription>
                    </Alert>
                  </>
                ) : (
                  <div className="text-center py-8 space-y-4">
                    <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
                    <div>
                      <h3 className="font-semibold text-lg">
                        Processing Mandate Authorization...
                      </h3>
                      <p className="text-sm text-gray-600 mt-2">
                        Connecting to payment gateway
                      </p>
                      <p className="text-sm text-gray-600">
                        Please do not close this window
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
          {/* Navigation Buttons */}
          <div className="flex justify-between pt-4 border-t">
            <Button
              variant="outline"
              className="cursor-pointer"
              onClick={() =>
                mandateStep > 1
                  ? setMandateStep(mandateStep - 1)
                  : setShowMandateCreation(false)
              }
              disabled={mandateProcessing}
            >
              {mandateStep === 1 ? "Cancel" : "Previous"}
            </Button>

            <Button
              onClick={handleMandateNextStep}
              className="cursor-pointer"
              disabled={
                (mandateStep === 2 && !selectedPaymentMethod) ||
                mandateProcessing ||
                (mandateStep === 2 &&
                  paymentMethods.filter((m) => m.type === "bank").length === 0)
              }
            >
              {mandateStep === 3
                ? mandateProcessing
                  ? "Processing..."
                  : "Authorize Mandate"
                : "Next"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Information Notice */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-start space-x-3">
            <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5" />
            <div className="space-y-2 text-sm">
              <p className="font-semibold">Payment & Mandate Information</p>
              <ul className="text-gray-600 space-y-1 list-disc list-inside">
                <li>All payment methods are verified before use</li>
                <li>
                  Security mandate is required for energy producers (Prosumers)
                </li>
                <li>
                  Mandate amount is calculated based on capacity, CUF, and
                  settlement days
                </li>
                <li>
                  Security amount will be released upon platform deregistration
                  or capacity reduction
                </li>
                <li>Transaction settlement happens within 24-48 hours</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

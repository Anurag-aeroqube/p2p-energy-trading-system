import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Label } from '@/app/components/ui/label';
import { Badge } from '@/app/components/ui/badge';
import { Checkbox } from '@/app/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/app/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/app/components/ui/select';
import { Input } from '@/app/components/ui/input';
import {
  Shield,
  Plus,
  ChevronRight,
  ChevronLeft,
  CheckCircle,
  XCircle,
  Edit2,
  Trash2,
  Eye,
  AlertCircle,
  Clock,
  Building2,
  Database,
  FileText,
  Zap,
  Receipt,
  Calendar,
  CheckCircle2
} from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/app/components/ui/alert';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/app/components/ui/dialog';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/app/components/ui/accordion';
import { Progress } from '@/app/components/ui/progress';

interface ConsentManagementProps {
  userData: any;
}

interface ActiveConsent {
  id: string;
  recipient: string;
  recipientType: 'platform' | 'aggregator';
  aggregatorName?: string;
  createdDate: string;
  validity: string;
  expiryDate: string;
  frequency: string;
  scope: {
    metadata: string[];
    intervalData: string[];
    eventData: string[];
    billingData: string[];
  };
}

interface ConsentHistory {
  id: string;
  recipient: string;
  action: 'revoked' | 'expired' | 'modified';
  date: string;
  reason?: string;
}

// Data field options based on requirements
const metadataFields = {
  prosumer: [
    'Participant ID',
    'Name',
    'Contact Information',
    'Location/Address',
    'DISCOM Details',
    'Connection Type',
    'Meter ID',
    'Solar Capacity (kW)',
    'Installation Date',
    'Inverter Details'
  ],
  consumer: [
    'Participant ID',
    'Name',
    'Contact Information',
    'Location/Address',
    'DISCOM Details',
    'Connection Type',
    'Meter ID',
    'Sanctioned Load'
  ]
};

const intervalDataFields = [
  'Energy Consumption (kWh)',
  'Energy Production (kWh)',
  'Energy Export to Grid (kWh)',
  'Energy Import from Grid (kWh)',
  'Net Energy (kWh)',
  'Power Factor',
  'Voltage (V)',
  'Current (A)',
  'Frequency (Hz)',
  'Active Power (kW)',
  'Reactive Power (kVAR)'
];

const eventDataFields = [
  'Scheduled Outage Notifications',
  'Unscheduled Outage Events',
  'Power Restoration Events',
  'Load Curtailment Notices',
  'Demand Response Events',
  'Grid Frequency Deviations',
  'Voltage Fluctuation Alerts',
  'Equipment Failure Alerts',
  'Maintenance Schedules',
  'Emergency Alerts',
  'Grid Stability Events'
];

const billingDataFields = [
  'Invoice Number',
  'Invoice Amount',
  'Invoice Date',
  'Payment Due Date',
  'Payment Status',
  'Energy Charges',
  'Demand Charges',
  'Fixed Charges',
  'Tax/GST Details',
  'Total Outstanding',
  'Payment History',
  'Rebates/Discounts'
];

const validityOptions = [
  { label: '1 Month', value: '1-month' },
  { label: '3 Months', value: '3-months' },
  { label: '6 Months', value: '6-months' },
  { label: '1 Year', value: '1-year' },
  { label: 'Custom Date', value: 'custom' }
];

const frequencyOptions = [
  'Real-time',
  '15 Minutes',
  'Hourly',
  'Daily',
  'Weekly',
  'Monthly'
];

const approvedAggregators = [
  'Green Energy Aggregator Ltd.',
  'Solar Power Trading Co.',
  'Renewable Energy Exchange',
  'Smart Grid Aggregator Pvt. Ltd.',
  'Clean Energy Partners'
];

const wizardSteps = [
  { id: 1, name: 'Entity', icon: Building2 },
  { id: 2, name: 'Metadata', icon: FileText },
  { id: 3, name: 'Interval Data', icon: Zap },
  { id: 4, name: 'Event Data', icon: AlertCircle },
  { id: 5, name: 'Billing Data', icon: Receipt },
  { id: 6, name: 'Validity', icon: Calendar },
  { id: 7, name: 'Summary', icon: CheckCircle2 }
];

export function ConsentManagement({ userData }: ConsentManagementProps) {
  const isProsumer = userData?.userType?.includes('Seller');
  const userDiscom = userData?.discom || 'MSEDCL';
  
  // State for consent creation wizard
  const [showConsentWizard, setShowConsentWizard] = useState(false);
  const [wizardStep, setWizardStep] = useState(1);
  const [isModifying, setIsModifying] = useState(false);
  const [modifyingConsentId, setModifyingConsentId] = useState<string | null>(null);
  
  const [newConsent, setNewConsent] = useState({
    recipientType: 'platform' as 'platform' | 'aggregator',
    aggregator: '',
    metadata: [] as string[],
    intervalData: [] as string[],
    eventData: [] as string[],
    billingData: [] as string[],
    validity: '6-months',
    customDate: '',
    frequency: 'Daily'
  });

  // Active consents
  const [activeConsents, setActiveConsents] = useState<ActiveConsent[]>([
    {
      id: 'AC001',
      recipient: 'P2P Energy Trading Platform',
      recipientType: 'platform',
      createdDate: '2025-01-15',
      validity: '1 Year',
      expiryDate: '2026-01-15',
      frequency: 'Real-time',
      scope: {
        metadata: ['Participant ID', 'Name', 'DISCOM Details', 'Meter ID'],
        intervalData: ['Energy Consumption (kWh)', 'Energy Production (kWh)'],
        eventData: ['Scheduled Outage Notifications', 'Power Restoration Events'],
        billingData: ['Invoice Amount', 'Payment Status']
      }
    },
    {
      id: 'AC002',
      recipient: 'Green Energy Aggregator Ltd.',
      recipientType: 'aggregator',
      aggregatorName: 'Green Energy Aggregator Ltd.',
      createdDate: '2025-01-18',
      validity: '6 Months',
      expiryDate: '2025-07-18',
      frequency: 'Hourly',
      scope: {
        metadata: ['Participant ID', 'Solar Capacity (kW)', 'Location/Address'],
        intervalData: ['Energy Production (kWh)', 'Energy Export to Grid (kWh)'],
        eventData: ['Load Curtailment Notices', 'Grid Stability Events'],
        billingData: []
      }
    }
  ]);

  // Consent history
  const [consentHistory, setConsentHistory] = useState<ConsentHistory[]>([
    {
      id: 'CH001',
      recipient: 'Solar Power Trading Co.',
      action: 'revoked',
      date: '2025-01-10',
      reason: 'User initiated revocation'
    },
    {
      id: 'CH002',
      recipient: 'P2P Energy Trading Platform',
      action: 'modified',
      date: '2025-01-12',
      reason: 'Updated data sharing frequency'
    },
    {
      id: 'CH003',
      recipient: 'Renewable Energy Exchange',
      action: 'expired',
      date: '2025-01-05',
      reason: 'Consent validity period ended'
    }
  ]);

  const totalSteps = 7;
  const progress = (wizardStep / totalSteps) * 100;

  const handleStartNewConsent = () => {
    setShowConsentWizard(true);
    setWizardStep(1);
    setIsModifying(false);
    setModifyingConsentId(null);
    setNewConsent({
      recipientType: 'platform',
      aggregator: '',
      metadata: [],
      intervalData: [],
      eventData: [],
      billingData: [],
      validity: '6-months',
      customDate: '',
      frequency: 'Daily'
    });
  };

  const handleModifyConsent = (consentId: string) => {
    const consent = activeConsents.find(c => c.id === consentId);
    if (consent) {
      setIsModifying(true);
      setModifyingConsentId(consentId);
      setNewConsent({
        recipientType: consent.recipientType,
        aggregator: consent.aggregatorName || '',
        metadata: [...consent.scope.metadata],
        intervalData: [...consent.scope.intervalData],
        eventData: [...consent.scope.eventData],
        billingData: [...consent.scope.billingData],
        validity: consent.validity.toLowerCase().replace(' ', '-'),
        customDate: '',
        frequency: consent.frequency
      });
      setShowConsentWizard(true);
      setWizardStep(1);
    }
  };

  const handleNextStep = () => {
    if (wizardStep < totalSteps) {
      setWizardStep(wizardStep + 1);
    }
  };

  const handlePreviousStep = () => {
    if (wizardStep > 1) {
      setWizardStep(wizardStep - 1);
    }
  };

  const handleToggleField = (category: 'metadata' | 'intervalData' | 'eventData' | 'billingData', field: string) => {
    const currentFields = newConsent[category];
    if (currentFields.includes(field)) {
      setNewConsent({
        ...newConsent,
        [category]: currentFields.filter(f => f !== field)
      });
    } else {
      setNewConsent({
        ...newConsent,
        [category]: [...currentFields, field]
      });
    }
  };

  const handleSelectAllFields = (category: 'metadata' | 'intervalData' | 'eventData' | 'billingData', fields: string[]) => {
    setNewConsent({
      ...newConsent,
      [category]: fields
    });
  };

  const handleClearAllFields = (category: 'metadata' | 'intervalData' | 'eventData' | 'billingData') => {
    setNewConsent({
      ...newConsent,
      [category]: []
    });
  };

  const handleCreateConsent = () => {
    if (isModifying && modifyingConsentId) {
      // Modify existing consent
      setActiveConsents(activeConsents.map(consent => 
        consent.id === modifyingConsentId
          ? {
              ...consent,
              recipient: newConsent.recipientType === 'platform' 
                ? 'P2P Energy Trading Platform' 
                : newConsent.aggregator,
              recipientType: newConsent.recipientType,
              aggregatorName: newConsent.recipientType === 'aggregator' ? newConsent.aggregator : undefined,
              validity: newConsent.validity === 'custom' ? 'Custom' : validityOptions.find(v => v.value === newConsent.validity)?.label || '',
              expiryDate: newConsent.validity === 'custom' ? newConsent.customDate : calculateExpiryDate(newConsent.validity),
              frequency: newConsent.frequency,
              scope: {
                metadata: newConsent.metadata,
                intervalData: newConsent.intervalData,
                eventData: newConsent.eventData,
                billingData: newConsent.billingData
              }
            }
          : consent
      ));
      
      // Add to history
      setConsentHistory([
        {
          id: `CH${String(consentHistory.length + 1).padStart(3, '0')}`,
          recipient: newConsent.recipientType === 'platform' ? 'P2P Platform' : newConsent.aggregator,
          action: 'modified',
          date: new Date().toISOString().split('T')[0],
          reason: 'User modified consent settings'
        },
        ...consentHistory
      ]);
      
      alert('Consent modified successfully!');
    } else {
      // Create new active consent
      const newActiveConsent: ActiveConsent = {
        id: `AC${String(activeConsents.length + 1).padStart(3, '0')}`,
        recipient: newConsent.recipientType === 'platform' 
          ? 'P2P Energy Trading Platform' 
          : newConsent.aggregator,
        recipientType: newConsent.recipientType,
        aggregatorName: newConsent.recipientType === 'aggregator' ? newConsent.aggregator : undefined,
        createdDate: new Date().toISOString().split('T')[0],
        validity: newConsent.validity === 'custom' ? 'Custom' : validityOptions.find(v => v.value === newConsent.validity)?.label || '',
        expiryDate: newConsent.validity === 'custom' ? newConsent.customDate : calculateExpiryDate(newConsent.validity),
        frequency: newConsent.frequency,
        scope: {
          metadata: newConsent.metadata,
          intervalData: newConsent.intervalData,
          eventData: newConsent.eventData,
          billingData: newConsent.billingData
        }
      };

      setActiveConsents([...activeConsents, newActiveConsent]);
      alert('Consent created successfully!');
    }
    
    setShowConsentWizard(false);
  };

  const calculateExpiryDate = (validity: string): string => {
    const today = new Date();
    switch (validity) {
      case '1-month':
        today.setMonth(today.getMonth() + 1);
        break;
      case '3-months':
        today.setMonth(today.getMonth() + 3);
        break;
      case '6-months':
        today.setMonth(today.getMonth() + 6);
        break;
      case '1-year':
        today.setFullYear(today.getFullYear() + 1);
        break;
    }
    return today.toISOString().split('T')[0];
  };

  const handleRevokeConsent = (id: string) => {
    const consent = activeConsents.find(c => c.id === id);
    if (consent) {
      // Move to history
      setConsentHistory([
        {
          id: `CH${String(consentHistory.length + 1).padStart(3, '0')}`,
          recipient: consent.recipient,
          action: 'revoked',
          date: new Date().toISOString().split('T')[0],
          reason: 'User initiated revocation'
        },
        ...consentHistory
      ]);
      // Remove from active
      setActiveConsents(activeConsents.filter(c => c.id !== id));
      alert('Consent revoked successfully');
    }
  };

  const isStepValid = (): boolean => {
    switch (wizardStep) {
      case 1:
        return newConsent.recipientType === 'platform' || newConsent.aggregator !== '';
      case 2:
      case 3:
      case 4:
      case 5:
        return true; // Optional selections
      case 6:
        return newConsent.validity !== '' && newConsent.frequency !== '' && 
               (newConsent.validity !== 'custom' || newConsent.customDate !== '');
      case 7:
        return true; // Summary
      default:
        return false;
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex lg:items-center space-x-2">
            <Shield className="w-6 h-6 text-blue-600" />
            <div>
              <CardTitle>Consent Management</CardTitle>
              <CardDescription>Create and manage your data sharing consents</CardDescription>
            </div>
          </div>
        </CardHeader>
      </Card>

      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>About Data Consent</AlertTitle>
        <AlertDescription>
          You have complete control over your data. Create consents to share specific data with the P2P Platform 
          or approved Aggregators. You can modify or revoke any consent at any time.
          <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-lg">
            <p className="text-sm font-semibold text-amber-900 flex items-center gap-2">
              <AlertCircle className="h-4 w-4" />
              Important Note:
            </p>
            <p className="text-sm text-amber-800 mt-1">
              An active consent for the <strong>P2P Energy Trading Platform</strong> is mandatory to trade on the platform. 
              Without an active platform consent, you will not be able to participate in P2P energy trading.
            </p>
          </div>
        </AlertDescription>
      </Alert>

      {/* Section 1: Create New Consent */}
      <Card>
        <CardHeader>
          <div className="flex lg:items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Plus className="w-5 h-5" />
                Create New Consent
              </CardTitle>
              <CardDescription>Grant data sharing permission to platform or aggregator</CardDescription>
            </div>
            <Button onClick={handleStartNewConsent}>
              <Plus className="w-4 h-4 lg:mr-2" />
              New Consent
            </Button>
          </div>
        </CardHeader>
      </Card>

      {/* Consent Creation Wizard Dialog */}
      <Dialog open={showConsentWizard} onOpenChange={setShowConsentWizard}>
        <DialogContent className="w-[95vw] max-w-3xl max-h-[85vh] flex flex-col overflow-hidden">
          <DialogHeader>
            <DialogTitle>
              {isModifying ? 'Modify' : 'Create'} Data Sharing Consent
            </DialogTitle>
            <DialogDescription>Step {wizardStep} of {totalSteps}</DialogDescription>
          </DialogHeader>

          {/* Progress Bar */}
          <Progress value={progress} className="h-2" />

          {/* Stepper with Icons */}
          <div className="flex justify-between pb-4 sm:pb-6 xl:pb-8 -mx-2 px-2 overflow-x-auto">
            {wizardSteps.map((step) => {
              const StepIcon = step.icon;
              const isCompleted = wizardStep > step.id;
              const isCurrent = wizardStep === step.id;
              
              return (
                <div key={step.id} className="flex flex-col 2xl:pb-0 items-center flex-1 2xl:min-w-[70px]">
                  <div className={`
                    2xl:w-10 2xl:h-10 w-8 h-8 p-2 2xl:pb-0  rounded-full flex items-center justify-center transition-all
                    ${isCompleted ? 'bg-green-500 text-white' : 
                      isCurrent ? 'bg-blue-500 text-white' : 
                      'bg-gray-200 text-gray-500'}
                  `}>
                    {isCompleted ? <CheckCircle className="w-5 h-5" /> : <StepIcon className="w-5 h-5" />}
                  </div>
                  <span className={`text-[10px] mt-1 text-center ${isCurrent ? 'font-semibold' : ''}`}>
                    {step.name}
                  </span>
                </div>
              );
            })}
          </div>
          
          
          <div className="flex-1 overflow-y-auto py-2 2xl:py-4 px-2 -mx-1">
            {/* Step 1: Select Entity */}
            {wizardStep === 1 && (
              <div className="lg:space-y-2 animate-in fade-in-50 duration-500">
                <Label className="text-base font-semibold">Select Entity</Label>
                <p className="text-sm text-gray-600 mb-4">Choose the entity you want to share your data with</p>
                <div className="space-y-3">
                  <div 
                    className={`p-5 border-2 rounded-lg cursor-pointer transition-all ${
                      newConsent.recipientType === 'platform' 
                        ? 'bg-blue-50 border-blue-500' 
                        : 'hover:bg-blue-50 hover:border-blue-300'
                    }`}
                    onClick={() => setNewConsent({ ...newConsent, recipientType: 'platform', aggregator: '' })}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                        <Database className="w-6 h-6 text-blue-600" />
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-lg">P2P Energy Trading Platform</p>
                        <p className="text-sm text-gray-600">Share data with this platform for trading and analytics</p>
                      </div>
                      <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                        newConsent.recipientType === 'platform' 
                          ? 'border-blue-500 bg-blue-500' 
                          : 'border-gray-300'
                      }`}>
                        {newConsent.recipientType === 'platform' && (
                          <div className="w-3 h-3 bg-white rounded-full"></div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div 
                    className={`p-5 border-2 rounded-lg cursor-pointer transition-all ${
                      newConsent.recipientType === 'aggregator' 
                        ? 'bg-green-50 border-green-500' 
                        : 'hover:bg-green-50 hover:border-green-300'
                    }`}
                    onClick={() => setNewConsent({ ...newConsent, recipientType: 'aggregator', aggregator: '' })}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                        <Building2 className="w-6 h-6 text-green-600" />
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-lg">Third-Party Aggregator</p>
                        <p className="text-sm text-gray-600">Share data with verified energy aggregators</p>
                      </div>
                      <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                        newConsent.recipientType === 'aggregator' 
                          ? 'border-green-500 bg-green-500' 
                          : 'border-gray-300'
                      }`}>
                        {newConsent.recipientType === 'aggregator' && (
                          <div className="w-3 h-3 bg-white rounded-full"></div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {newConsent.recipientType === 'aggregator' && (
                  <div className="space-y-4 mt-6 p-5 bg-gray-50 rounded-lg border animate-in fade-in-50 duration-500">
                    <Label className="text-base font-semibold">Select Approved Aggregator</Label>
                    <Select value={newConsent.aggregator} onValueChange={(value) => setNewConsent({ ...newConsent, aggregator: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose an aggregator" />
                      </SelectTrigger>
                      <SelectContent>
                        {approvedAggregators.map((aggregator) => (
                          <SelectItem key={aggregator} value={aggregator}>
                            {aggregator}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Alert className="bg-blue-50 border-blue-200">
                      <Shield className="h-4 w-4 text-blue-600" />
                      <AlertDescription className="text-blue-800 text-sm">
                        All aggregators listed are verified and approved by <strong>{userDiscom}</strong>
                      </AlertDescription>
                    </Alert>
                  </div>
                )}
              </div>
            )}

            {/* Step 2: Select Metadata */}
            {wizardStep === 2 && (
              <div className="space-y-4 animate-in fade-in-50 duration-500">
                <div className="lg:flex space-y-2 lg:space-y-0 items-center justify-between">
                  <Label className="text-base font-semibold">Select Metadata to Share</Label>
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleSelectAllFields('metadata', metadataFields[isProsumer ? 'prosumer' : 'consumer'])}
                    >
                      Select All
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleClearAllFields('metadata')}
                    >
                      Clear All
                    </Button>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 max-h-96 overflow-y-auto p-4 border-2 rounded-lg bg-gray-50">
                  {metadataFields[isProsumer ? 'prosumer' : 'consumer'].map((field) => (
                    <div key={field} className="flex items-center space-x-2 sm:p-2 p-1 hover:bg-white rounded transition-all">
                      <Checkbox
                        id={`meta-${field}`}
                        checked={newConsent.metadata.includes(field)}
                        onCheckedChange={() => handleToggleField('metadata', field)}
                      />
                      <Label htmlFor={`meta-${field}`} className="text-sm cursor-pointer flex-1">
                        {field}
                      </Label>
                    </div>
                  ))}
                </div>
                <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
                  <p className="text-sm font-semibold text-blue-900">
                    <CheckCircle2 className="w-4 h-4 inline mr-2" />
                    {newConsent.metadata.length} field(s) selected
                  </p>
                </div>
              </div>
            )}

            {/* Step 3: Select Interval Data */}
            {wizardStep === 3 && (
              <div className="space-y-4 animate-in fade-in-50 duration-500">
                <div className="lg:flex space-y-2 lg:space-y-0 items-center justify-between">
                  <Label className="text-base font-semibold">Select 15-Minute Interval Data Parameters</Label>
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleSelectAllFields('intervalData', intervalDataFields)}
                    >
                      Select All
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleClearAllFields('intervalData')}
                    >
                      Clear All
                    </Button>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 max-h-96 overflow-y-auto p-4 border-2 rounded-lg bg-gray-50">
                  {intervalDataFields.map((field) => (
                    <div key={field} className="flex items-center space-x-2 sm:p-2 p-0 hover:bg-white rounded transition-all">
                      <Checkbox
                        id={`interval-${field}`}
                        checked={newConsent.intervalData.includes(field)}
                        onCheckedChange={() => handleToggleField('intervalData', field)}
                      />
                      <Label htmlFor={`interval-${field}`} className="text-sm cursor-pointer flex-1">
                        {field}
                      </Label>
                    </div>
                  ))}
                </div>
                <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
                  <p className="text-sm font-semibold text-blue-900">
                    <CheckCircle2 className="w-4 h-4 inline mr-2" />
                    {newConsent.intervalData.length} parameter(s) selected
                  </p>
                </div>
              </div>
            )}

            {/* Step 4: Select Event Data */}
            {wizardStep === 4 && (
              <div className="space-y-4 animate-in fade-in-50 duration-500">
                <div className="lg:flex lg:space-y-0 space-y-2 items-center justify-between">
                  <div>
                    <Label className="text-base font-semibold">Select Event Data Parameters</Label>
                    <p className="text-sm text-gray-600 mt-1">Events related to outages, curtailment, and grid operations</p>
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleSelectAllFields('eventData', eventDataFields)}
                    >
                      Select All
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleClearAllFields('eventData')}
                    >
                      Clear All
                    </Button>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 max-h-96 overflow-y-auto p-4 border-2 rounded-lg bg-gray-50">
                  {eventDataFields.map((field) => (
                    <div key={field} className="flex items-center space-x-2 sm:p-2 p-0 hover:bg-white rounded transition-all">
                      <Checkbox
                        id={`event-${field}`}
                        checked={newConsent.eventData.includes(field)}
                        onCheckedChange={() => handleToggleField('eventData', field)}
                      />
                      <Label htmlFor={`event-${field}`} className="text-sm cursor-pointer flex-1">
                        {field}
                      </Label>
                    </div>
                  ))}
                </div>
                <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
                  <p className="text-sm font-semibold text-blue-900">
                    <CheckCircle2 className="w-4 h-4 inline mr-2" />
                    {newConsent.eventData.length} parameter(s) selected
                  </p>
                </div>
              </div>
            )}

            {/* Step 5: Select Billing Data */}
            {wizardStep === 5 && (
              <div className="space-y-4 animate-in fade-in-50 duration-500">
                <div className="sm:flex space-y-2 sm:space-y-0 items-center justify-between">
                  <Label className="text-base font-semibold">Select Billing Data Parameters</Label>
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleSelectAllFields('billingData', billingDataFields)}
                    >
                      Select All
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleClearAllFields('billingData')}
                    >
                      Clear All
                    </Button>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 max-h-96 overflow-y-auto p-4 border-2 rounded-lg bg-gray-50">
                  {billingDataFields.map((field) => (
                    <div key={field} className="flex items-center space-x-2 sm:p-2 p-0 hover:bg-white rounded transition-all">
                      <Checkbox
                        id={`billing-${field}`}
                        checked={newConsent.billingData.includes(field)}
                        onCheckedChange={() => handleToggleField('billingData', field)}
                      />
                      <Label htmlFor={`billing-${field}`} className="text-sm cursor-pointer flex-1">
                        {field}
                      </Label>
                    </div>
                  ))}
                </div>
                <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
                  <p className="text-sm font-semibold text-blue-900">
                    <CheckCircle2 className="w-4 h-4 inline mr-2" />
                    {newConsent.billingData.length} parameter(s) selected
                  </p>
                </div>
              </div>
            )}

            {/* Step 6: Set Validity & Frequency */}
            {wizardStep === 6 && (
              <div className="sm:space-y-6 space-y-4 animate-in fade-in-50 duration-500">
                <div className="sm:space-y-4 space-y-2 ">
                  <Label className="text-base font-semibold">Set Consent Validity Period</Label>
                  <Select value={newConsent.validity} onValueChange={(value) => setNewConsent({ ...newConsent, validity: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {validityOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  {newConsent.validity === 'custom' && (
                    <div className="space-y-2 animate-in fade-in-50 duration-300">
                      <Label htmlFor="customDate">Select Custom Expiry Date</Label>
                      <Input
                        id="customDate"
                        type="date"
                        value={newConsent.customDate}
                        onChange={(e) => setNewConsent({ ...newConsent, customDate: e.target.value })}
                        min={new Date().toISOString().split('T')[0]}
                      />
                    </div>
                  )}
                </div>

                <div className="sm:space-y-4 space-y-2">
                  <Label className="text-base font-semibold">Set Data Sharing Frequency</Label>
                  <Select value={newConsent.frequency} onValueChange={(value) => setNewConsent({ ...newConsent, frequency: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {frequencyOptions.map((option) => (
                        <SelectItem key={option} value={option}>
                          {option}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}

            {/* Step 7: Consent Summary */}
            {wizardStep === 7 && (
              <div className="space-y-4 animate-in fade-in-50 duration-500">
                <Label className="text-base font-semibold">Consent Summary</Label>
                <Alert className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-300">
                  
                  <Shield className="h-5 w-5 text-blue-600 mt-1" />
                  <AlertTitle className="text-blue-900 text-lg">Review Your Consent</AlertTitle>
                
                  <AlertDescription className="text-blue-800 space-y-3 mt-3">
                    <div className="grid grid-cols-2 gap-3 w-full">
                      <div className="bg-white p-3 rounded-lg">
                        <p className="text-xs text-gray-600 mb-1">Recipient</p>
                        <p className="font-semibold">{newConsent.recipientType === 'platform' ? 'P2P Platform' : newConsent.aggregator}</p>
                      </div>
                      <div className="bg-white p-3 rounded-lg">
                        <p className="text-xs text-gray-600 mb-1">Type</p>
                        <p className="font-semibold">{newConsent.recipientType === 'platform' ? 'Platform' : 'Aggregator'}</p>
                      </div>
                      <div className="bg-white p-3 rounded-lg">
                        <p className="text-xs text-gray-600 mb-1">Validity</p>
                        <p className="font-semibold">
                          {newConsent.validity === 'custom' 
                            ? `Until ${newConsent.customDate}` 
                            : validityOptions.find(v => v.value === newConsent.validity)?.label}
                        </p>
                      </div>
                      <div className="bg-white p-3 rounded-lg">
                        <p className="text-xs text-gray-600 mb-1">Frequency</p>
                        <p className="font-semibold">{newConsent.frequency}</p>
                      </div>
                    </div>

                    <div className="bg-white p-4 rounded-lg space-y-3 w-full">
                      <h5 className="font-semibold text-gray-900">Data Scope:</h5>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="font-semibold text-gray-700 mb-1">
                            <FileText className="w-4 h-4 inline mr-1" />
                            Metadata
                          </p>
                          <Badge variant="secondary">{newConsent.metadata.length} fields</Badge>
                        </div>
                        <div>
                          <p className="font-semibold text-gray-700 mb-1">
                            <Zap className="w-4 h-4 inline mr-1" />
                            Interval Data
                          </p>
                          <Badge variant="secondary">{newConsent.intervalData.length} parameters</Badge>
                        </div>
                        <div>
                          <p className="font-semibold text-gray-700 mb-1">
                            <AlertCircle className="w-4 h-4 inline mr-1" />
                            Event Data
                          </p>
                          <Badge variant="secondary">{newConsent.eventData.length} parameters</Badge>
                        </div>
                        <div>
                          <p className="font-semibold text-gray-700 mb-1">
                            <Receipt className="w-4 h-4 inline mr-1" />
                            Billing Data
                          </p>
                          <Badge variant="secondary">{newConsent.billingData.length} parameters</Badge>
                        </div>
                      </div>
                    </div>

                    <Alert className="bg-amber-50 border-amber-300">
                      <AlertCircle className="h-4 w-4 text-amber-600" />
                      <AlertDescription className="text-amber-900 text-sm">
                        By proceeding, you authorize the sharing of selected data with the recipient as per the terms above. 
                        You can modify or revoke this consent at any time.
                      </AlertDescription>
                    </Alert>
                  </AlertDescription>
                </Alert>
              </div>
            )}
          </div>

          {/* Navigation Buttons */}
          <div className="flex justify-between pt-4 border-t">
            <Button variant="outline" onClick={handlePreviousStep} disabled={wizardStep === 1}>
              <ChevronLeft className="w-4 h-4 lg:mr-2" />
              Previous
            </Button>
            
            {wizardStep < totalSteps ? (
              <Button onClick={handleNextStep} disabled={!isStepValid()}>
                Next
                <ChevronRight className="w-4 h-4 lg:ml-2" />
              </Button>
            ) : (
              <Button onClick={handleCreateConsent} disabled={!isStepValid()} className="bg-green-600 hover:bg-green-700">
                <CheckCircle className="w-4 h-4 " />
                {isModifying ? 'Save Changes' : 'Create Consent'}
              </Button>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Section 2: Active Consents */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-green-600" />
            Active Consents
          </CardTitle>
          <CardDescription>Currently active data sharing permissions</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {activeConsents.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <Shield className="w-16 h-16 mx-auto mb-4 opacity-30" />
              <p className="text-lg font-semibold mb-2">No Active Consents</p>
              <p className="text-sm">Create a new consent to start sharing data.</p>
            </div>
          ) : (
            activeConsents.map((consent) => (
              <div key={consent.id} className="border-2 rounded-lg p-4 lg:p-5 space-y-3 hover:shadow-md transition-all">
                <div className="lg:flex items-start justify-between">
                  <div className="flex-1">
                    <div className="lg:flex items-center gap-2 mb-2">
                      <div className='flex items-center space-x-2'>
                      {consent.recipientType === 'platform' ? (
                        <Database className="w-5 h-5 text-blue-600" />
                      ) : (
                        <Building2 className="w-5 h-5 text-green-600" />
                      )}
                      <h4 className="font-semibold text-lg">{consent.recipient}</h4>
                      </div>
                      <div className='space-x-2'>
                      <Badge variant="default" className="bg-green-500">Active</Badge>
                      {consent.recipientType === 'aggregator' && (
                        <Badge variant="outline">Aggregator</Badge>
                      )}
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-sm text-gray-600 mb-3">
                      <p><strong>Created:</strong> {consent.createdDate}</p>
                      <p><strong>Expires:</strong> {consent.expiryDate}</p>
                      <p><strong>Validity:</strong> {consent.validity}</p>
                      <p><strong>Frequency:</strong> {consent.frequency}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => handleModifyConsent(consent.id)}>
                      <Edit2 className="w-4 h-4 lg:mr-2" />
                      Modify
                    </Button>
                    <Button variant="destructive" size="sm" onClick={() => handleRevokeConsent(consent.id)}>
                      <Trash2 className="w-4 h-4 lg:mr-2" />
                      Revoke
                    </Button>
                  </div>
                </div>

                <Accordion type="single" collapsible>
                  <AccordionItem value="scope" className="border-0">
                    <AccordionTrigger className="text-sm hover:no-underline py-2">
                      <span className="flex items-center text-blue-600 font-semibold">
                        <Eye className="w-4 h-4 mr-2" />
                        View Consent Scope
                      </span>
                    </AccordionTrigger>
                    <AccordionContent className="space-y-3 pt-3">
                      {consent.scope.metadata.length > 0 && (
                        <div className="bg-blue-50 p-3 rounded border border-blue-200">
                          <p className="text-xs font-semibold text-blue-900 mb-2 flex items-center gap-1">
                            <FileText className="w-4 h-4" />
                            Metadata ({consent.scope.metadata.length}):
                          </p>
                          <div className="flex flex-wrap gap-1">
                            {consent.scope.metadata.map((field) => (
                              <Badge key={field} variant="outline" className="text-xs">
                                {field}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                      {consent.scope.intervalData.length > 0 && (
                        <div className="bg-purple-50 p-3 rounded border border-purple-200">
                          <p className="text-xs font-semibold text-purple-900 mb-2 flex items-center gap-1">
                            <Zap className="w-4 h-4" />
                            Interval Data ({consent.scope.intervalData.length}):
                          </p>
                          <div className="flex flex-wrap gap-1">
                            {consent.scope.intervalData.map((field) => (
                              <Badge key={field} variant="outline" className="text-xs">
                                {field}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                      {consent.scope.eventData.length > 0 && (
                        <div className="bg-amber-50 p-3 rounded border border-amber-200">
                          <p className="text-xs font-semibold text-amber-900 mb-2 flex items-center gap-1">
                            <AlertCircle className="w-4 h-4" />
                            Event Data ({consent.scope.eventData.length}):
                          </p>
                          <div className="flex flex-wrap gap-1">
                            {consent.scope.eventData.map((field) => (
                              <Badge key={field} variant="outline" className="text-xs">
                                {field}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                      {consent.scope.billingData.length > 0 && (
                        <div className="bg-green-50 p-3 rounded border border-green-200">
                          <p className="text-xs font-semibold text-green-900 mb-2 flex items-center gap-1">
                            <Receipt className="w-4 h-4" />
                            Billing Data ({consent.scope.billingData.length}):
                          </p>
                          <div className="flex flex-wrap gap-1">
                            {consent.scope.billingData.map((field) => (
                              <Badge key={field} variant="outline" className="text-xs">
                                {field}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      {/* Section 3: Consent History */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="w-5 h-5" />
            Consent History
          </CardTitle>
          <CardDescription>Revoked, expired, and modified consents</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {consentHistory.length === 0 ? (
              <p className="text-center py-8 text-gray-500">No consent history</p>
            ) : (
              consentHistory.map((record) => (
                <div key={record.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border hover:shadow-sm transition-all">
                  <div className="flex lg:items-center space-x-3">
                    {record.action === 'revoked' && <XCircle className="w-5 h-5 text-red-600" />}
                    {record.action === 'expired' && <Clock className="w-5 h-5 text-orange-600" />}
                    {record.action === 'modified' && <Edit2 className="w-5 h-5 text-purple-600" />}
                    <div>
                      <p className="font-semibold text-sm">{record.recipient}</p>
                      <p className="text-xs text-gray-600">
                        {record.action.charAt(0).toUpperCase() + record.action.slice(1)} on {record.date}
                      </p>
                      {record.reason && (
                        <p className="text-xs text-gray-500 mt-1">{record.reason}</p>
                      )}
                    </div>
                  </div>
                  <Badge 
                    variant={
                      record.action === 'revoked' ? 'destructive' : 
                      record.action === 'expired' ? 'secondary' : 
                      'outline'
                    }
                    className={
                      record.action === 'expired' ? 'bg-orange-100 text-orange-800 border-orange-300' :
                      record.action === 'modified' ? 'bg-purple-100 text-purple-800 border-purple-300' :
                      ''
                    }
                  >
                    {record.action}
                  </Badge>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
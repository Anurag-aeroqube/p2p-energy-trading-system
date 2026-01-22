import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Badge } from '@/app/components/ui/badge';
import { Progress } from '@/app/components/ui/progress';
import { RiArrowDropDownLine } from "react-icons/ri";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/app/components/ui/dropdown-menu';
import {
  Zap,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Activity,
  Settings,
  LogOut,
  Shield,
  CreditCard,
  Home,
  BarChart3,
  FileText,
  Bell,
  Menu,
  X
} from 'lucide-react';
import { ConsentManagement } from '@/app/components/ConsentManagement';
import { PaymentInformation } from '@/app/components/PaymentInformation';

interface DashboardProps {
  userData: any;
  onLogout: () => void;
}

export function Dashboard({ userData, onLogout }: DashboardProps) {
  const [activeModule, setActiveModule] = useState('overview');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  const isProsumer = userData.persona === 'prosumer';

  const handleModuleChange = (module: string) => {
    setActiveModule(module);
    setIsMobileMenuOpen(false);
  };

  const getInitials = (name: string) => {
    if (!name) return 'U';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  // Mock data
  const stats = {
    energyProduced: 450,
    energySold: 320,
    energyBought: 180,
    earnings: 4250,
    savings: 1890,
    activeTrades: 12
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center sm:space-x-3 space-x-2">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setIsMobileMenuOpen(true)}
            >
              <Menu className="w-6 h-6" />
            </Button>
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-green-500 rounded-full flex items-center justify-center">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="sm:font-bold font-semibold sm:text-lg text-sm">P2P Energy Trading</h1>
              {/* <p className="text-xs text-gray-600">{userData.userType}</p> */}
            </div>
          </div>
          
          <div className="flex items-center sm:space-x-4 space-x-2">
            <Button variant="ghost" size="icon">
              <Bell className="w-5 h-5" />
            </Button>
            <Badge variant={isProsumer ? 'default' : 'secondary'} className="hidden sm:inline-flex">
              {isProsumer ? 'Prosumer' : 'Consumer'}
            </Badge>
            
            {/* Desktop Logout */}
            <Button variant="outline" size="sm" onClick={onLogout} className="hidden sm:flex">
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
            
            {/* Mobile Dropdown Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild className="sm:hidden">
                <div className="flex gap-2 items-center border rounded-md py-1 px-1 cursor-pointer">
                  {userData.avatar_url ? (
                    <img
                      className="w-7 h-7 rounded-full object-cover"
                      src={userData.avatar_url}
                      alt="User avatar"
                    />
                  ) : (
                    <div className="w-7 h-7 rounded-full border bg-green-600 text-white text-xs font-bold flex items-center justify-center">
                      {getInitials(userData.fullName || userData.email || 'User')}
                    </div>
                  )}
                  <span className="capitalize max-w-[50px] truncate text-sm">
                    {userData.fullName || userData.email?.split("@")[0] || "User"}
                  </span>
                  <RiArrowDropDownLine size={20} />
                  {/* <Menu className="w-4 h-4" /> */}
                </div>
              </DropdownMenuTrigger>

              <DropdownMenuContent className="w-52 mr-4">
                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {/* <DropdownMenuItem onClick={() => setActiveModule('settings')}>
                  <Settings className="w-4 h-4 mr-2" />
                  Settings
                </DropdownMenuItem> */}
                <DropdownMenuItem
                  onClick={onLogout}
                  className="text-red-600 cursor-pointer"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0  bg-opacity-20 z-50 lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Mobile Sidebar */}
      <div
        className={`fixed top-0 left-0 h-full w-68 bg-white shadow-xl z-50 transform transition-transform duration-300 ease-in-out lg:hidden ${
          isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-4 border-b flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-green-500 rounded-full flex items-center justify-center">
              <Zap className="w-5 h-5 text-white" />
            </div>
                <div>
              <h1 className="sm:font-bold font-semibold sm:text-lg text-xs">P2P Energy Trading</h1>
              <p className="text-xs text-gray-600">{userData.userType}</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            <X className="w-5 h-5" />
          </Button>
        </div>
        <nav className="p-4 space-y-1">
          <Button
            variant={activeModule === 'overview' ? 'default' : 'ghost'}
            className="w-full justify-start"
            onClick={() => handleModuleChange('overview')}
          >
            <Home className="w-4 h-4 mr-3" />
            Overview
          </Button>
          <Button
            variant={activeModule === 'trading' ? 'default' : 'ghost'}
            className="w-full justify-start"
            onClick={() => handleModuleChange('trading')}
          >
            <BarChart3 className="w-4 h-4 mr-3" />
            Trading
          </Button>
          <Button
            variant={activeModule === 'consent' ? 'default' : 'ghost'}
            className="w-full justify-start"
            onClick={() => handleModuleChange('consent')}
          >
            <Shield className="w-4 h-4 mr-3" />
            Consent Management
          </Button>
          <Button
            variant={activeModule === 'payment' ? 'default' : 'ghost'}
            className="w-full justify-start"
            onClick={() => handleModuleChange('payment')}
          >
            <CreditCard className="w-4 h-4 mr-3" />
            Payment Info
          </Button>
          <Button
            variant={activeModule === 'reports' ? 'default' : 'ghost'}
            className="w-full justify-start"
            onClick={() => handleModuleChange('reports')}
          >
            <FileText className="w-4 h-4 mr-3" />
            Reports
          </Button>
          <Button
            variant={activeModule === 'settings' ? 'default' : 'ghost'}
            className="w-full justify-start"
            onClick={() => handleModuleChange('settings')}
          >
            <Settings className="w-4 h-4 mr-3" />
            Settings
          </Button>
        </nav>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-12 gap-6">
          {/* Sidebar Navigation - Hidden on mobile */}
          <div className="col-span-3 hidden lg:block">
            <Card>
              <CardContent className="p-4">
                <nav className="space-y-1">
                  <Button
                    variant={activeModule === 'overview' ? 'default' : 'ghost'}
                    className="w-full justify-start"
                    onClick={() => setActiveModule('overview')}
                  >
                    <Home className="w-4 h-4 mr-3" />
                    Overview
                  </Button>
                  <Button
                    variant={activeModule === 'trading' ? 'default' : 'ghost'}
                    className="w-full justify-start"
                    onClick={() => setActiveModule('trading')}
                  >
                    <BarChart3 className="w-4 h-4 mr-3" />
                    Trading
                  </Button>
                  <Button
                    variant={activeModule === 'consent' ? 'default' : 'ghost'}
                    className="w-full justify-start"
                    onClick={() => setActiveModule('consent')}
                  >
                    <Shield className="w-4 h-4 mr-3" />
                    Consent Management
                  </Button>
                  <Button
                    variant={activeModule === 'payment' ? 'default' : 'ghost'}
                    className="w-full justify-start"
                    onClick={() => setActiveModule('payment')}
                  >
                    <CreditCard className="w-4 h-4 mr-3" />
                    Payment Info
                  </Button>
                  <Button
                    variant={activeModule === 'reports' ? 'default' : 'ghost'}
                    className="w-full justify-start"
                    onClick={() => setActiveModule('reports')}
                  >
                    <FileText className="w-4 h-4 mr-3" />
                    Reports
                  </Button>
                  <Button
                    variant={activeModule === 'settings' ? 'default' : 'ghost'}
                    className="w-full justify-start"
                    onClick={() => setActiveModule('settings')}
                  >
                    <Settings className="w-4 h-4 mr-3" />
                    Settings
                  </Button>
                </nav>
              </CardContent>
            </Card>
          </div>

          {/* Main Content - Full width on mobile */}
          <div className="col-span-12 lg:col-span-9">
            {activeModule === 'overview' && (
              <div className="sm:space-y-6 space-y-3 animate-in fade-in-50 duration-500">
                <div>
                  <h2 className="sm:text-2xl text-xl font-bold mb-1">Welcome back, {userData.fullName?.split(' ')[0] || 'User'}!</h2>
                  <p className="text-gray-600">Here's your energy trading overview</p>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {isProsumer && (
                    <>
                      <Card>
                        <CardHeader className="sm:pb-2">
                          <CardDescription>Energy Produced</CardDescription>
                          <CardTitle className="text-2xl">{stats.energyProduced} kWh</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="flex items-center text-green-600 text-sm">
                            <TrendingUp className="w-4 h-4 mr-1" />
                            +12% from last month
                          </div>
                        </CardContent>
                      </Card>

                      <Card>
                        <CardHeader className="pb-2">
                          <CardDescription>Energy Sold</CardDescription>
                          <CardTitle className="text-2xl">{stats.energySold} kWh</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <Progress value={71} className="h-2" />
                          <p className="text-xs text-gray-600 mt-1">71% of production</p>
                        </CardContent>
                      </Card>

                      <Card>
                        <CardHeader className="pb-2">
                          <CardDescription>Earnings</CardDescription>
                          <CardTitle className="text-2xl">₹{stats.earnings}</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="flex items-center text-green-600 text-sm">
                            <DollarSign className="w-4 h-4 mr-1" />
                            +₹450 this week
                          </div>
                        </CardContent>
                      </Card>
                    </>
                  )}

                  <Card>
                    <CardHeader className="pb-2">
                      <CardDescription>Energy Bought</CardDescription>
                      <CardTitle className="text-2xl">{stats.energyBought} kWh</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center text-blue-600 text-sm">
                        <TrendingDown className="w-4 h-4 mr-1" />
                        -8% from last month
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-2">
                      <CardDescription>Savings</CardDescription>
                      <CardTitle className="text-2xl">₹{stats.savings}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center text-green-600 text-sm">
                        <DollarSign className="w-4 h-4 mr-1" />
                        vs grid price
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-2">
                      <CardDescription>Active Trades</CardDescription>
                      <CardTitle className="text-2xl">{stats.activeTrades}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center text-blue-600 text-sm">
                        <Activity className="w-4 h-4 mr-1" />
                        Live now
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Recent Activity */}
                <Card>
                  <CardHeader>
                    <CardTitle>Recent Transactions</CardTitle>
                    <CardDescription>Your latest energy trades</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {[
                        { type: 'sell', amount: 50, price: 650, user: 'User #4523', time: '2 hours ago' },
                        { type: 'buy', amount: 30, price: 390, user: 'User #7821', time: '5 hours ago' },
                        { type: 'sell', amount: 75, price: 975, user: 'User #2341', time: '1 day ago' },
                      ].map((transaction, index) => (
                        <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                          <div className="flex items-center space-x-4">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                              transaction.type === 'sell' ? 'bg-green-100' : 'bg-blue-100'
                            }`}>
                              {transaction.type === 'sell' ? (
                                <TrendingUp className="w-5 h-5 text-green-600" />
                              ) : (
                                <TrendingDown className="w-5 h-5 text-blue-600" />
                              )}
                            </div>
                            <div>
                              <p className="font-semibold">
                                {transaction.type === 'sell' ? 'Sold' : 'Bought'} {transaction.amount} kWh
                              </p>
                              <p className="text-sm text-gray-600">{transaction.user}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold">₹{transaction.price}</p>
                            <p className="text-sm text-gray-600">{transaction.time}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {activeModule === 'trading' && (
              <div className="space-y-6 flex items-center justify-center animate-in fade-in-50 duration-500">
                <Card>
                  <CardHeader>
                    <CardTitle>Energy Trading</CardTitle>
                    <CardDescription>Manage your energy trades</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600">Trading interface will be implemented here.</p>
                  </CardContent>
                </Card>
              </div>
            )}

            {activeModule === 'consent' && (
              <div className="animate-in fade-in-50 duration-500">
                <ConsentManagement userData={userData} />
              </div>
            )}

            {activeModule === 'payment' && (
              <div className="animate-in fade-in-50 duration-500">
                <PaymentInformation userData={userData} />
              </div>
            )}

            {activeModule === 'reports' && (
              <div className="space-y-6 animate-in fade-in-50 duration-500">
                <Card>
                  <CardHeader>
                    <CardTitle>Reports & Analytics</CardTitle>
                    <CardDescription>View detailed reports</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600">Reports module will be implemented here.</p>
                  </CardContent>
                </Card>
              </div>
            )}

            {activeModule === 'settings' && (
              <div className="space-y-6 animate-in fade-in-50 duration-500">
                <Card>
                  <CardHeader>
                    <CardTitle>Settings</CardTitle>
                    <CardDescription>Manage your account preferences</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <h3 className="font-semibold mb-2">Account Information</h3>
                        <div className="space-y-2 text-sm">
                          <p><span className="text-gray-600">Name:</span> {userData.fullName}</p>
                          <p><span className="text-gray-600">Email:</span> {userData.email}</p>
                          <p><span className="text-gray-600">User Type:</span> {userData.userType}</p>
                          <p><span className="text-gray-600">State:</span> {userData.state}</p>
                          <p><span className="text-gray-600">DISCOM:</span> {userData.discom}</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
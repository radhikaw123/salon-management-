export type LoginRole = 'owner' | 'reception' | 'staff';

export type RootStackParamList = {
  OwnerTabs: undefined;
  Welcome: undefined;
  SignUp: undefined;
  Login: { role?: LoginRole } | undefined;
  StaffTabs: undefined;
  ReceptionTabs: undefined;
  CustomerVisits: { customerId: string };
  StaffBookingsDetail: {
    staffId: string;
    staffName: string;
    staffRole: string;
    initials: string;
    totalBookings: number;
  };
  Profile: { name?: string; subtitle?: string; caption?: string; initials?: string } | undefined;
};

export type OwnerTabParamList = {
  Dashboard: undefined;
  Services: undefined;
  Staff: undefined;
  Finance: undefined;
  Profile: { name?: string; subtitle?: string; caption?: string; initials?: string } | undefined;
};

export type StaffTabParamList = {
  MyCustomers: undefined;
  DailyEarnings: undefined;
  Profile: { name?: string; subtitle?: string; caption?: string; initials?: string } | undefined;
};

/*export type ReceptionTabParamList = {
  MasterCalendar: undefined;
  WalkInQueue: undefined;
  PosCheckout: undefined;
  ClientDirectory: undefined;
};*/
export type ReceptionTabParamList = {
  Appointments: undefined;
  Customers: undefined;
  Billing: undefined;
  Profile: undefined;
};
 

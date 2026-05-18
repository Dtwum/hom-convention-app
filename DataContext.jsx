import { createContext, useContext, useReducer, useEffect } from "react";

const DataContext = createContext(null);
export const useData = () => useContext(DataContext);

const HOTELS = [
  "Kempinski Hotel Gold Coast City",
  "Mövenpick Ambassador Hotel",
  "Labadi Beach Hotel",
  "Accra City Hotel",
  "African Regent Hotel",
  "Holiday Inn Accra Airport",
];

const initialState = {
  guests: [
    { id: "g1", firstName: "Abena", lastName: "Mensah", email: "abena@example.com", password: "Test1234!", phone: "+233244123456", country: "Ghana", hotel: "Kempinski Hotel Gold Coast City", roomNumber: "301", status: "active", checkedIn: true, createdAt: "2025-05-01T10:00:00Z" },
    { id: "g2", firstName: "Emmanuel", lastName: "Osei", email: "emmanuel@example.com", password: "Test1234!", phone: "+233555987654", country: "Nigeria", hotel: "Labadi Beach Hotel", roomNumber: "215", status: "active", checkedIn: false, createdAt: "2025-05-03T14:30:00Z" },
    { id: "g3", firstName: "Sarah", lastName: "Johnson", email: "sarah@example.com", password: "Test1234!", phone: "+12025551234", country: "USA", hotel: "Mövenpick Ambassador Hotel", roomNumber: "512", status: "active", checkedIn: true, createdAt: "2025-05-05T09:15:00Z" },
  ],
  admins: [
    { id: "a1", firstName: "Joseph", lastName: "Leader", email: "leader@hom.org", password: "Admin1234!", role: "admin", isLeader: true, setupComplete: true, invitedAt: "2025-04-01T00:00:00Z" },
    { id: "a2", firstName: "", lastName: "", email: "bearer1@hom.org", password: "Bearer1234!", role: "admin", isLeader: false, setupComplete: true, invitedAt: "2025-04-10T00:00:00Z" },
  ],
  invitations: [
    { id: "inv1", email: "bearer2@hom.org", invitedBy: "a1", invitedAt: "2025-05-01T00:00:00Z", used: false, token: "inv_tok_bearer2" },
  ],
  laundryRequests: [
    { id: "l1", guestId: "g1", guestName: "Abena Mensah", items: [{ name: "Shirts", qty: 3 }, { name: "Trousers", qty: 2 }], status: "completed", notes: "Handle with care", submittedAt: "2025-05-06T08:00:00Z", updatedAt: "2025-05-07T10:00:00Z", confirmedByGuest: true, adminNote: "" },
    { id: "l2", guestId: "g2", guestName: "Emmanuel Osei", items: [{ name: "Suit Jacket", qty: 1 }, { name: "Dress Shirts", qty: 4 }], status: "processing", notes: "", submittedAt: "2025-05-08T11:00:00Z", updatedAt: "2025-05-08T11:30:00Z", confirmedByGuest: false, adminNote: "At dry cleaner" },
    { id: "l3", guestId: "g3", guestName: "Sarah Johnson", items: [{ name: "Blouses", qty: 2 }, { name: "Skirts", qty: 2 }], status: "pending", notes: "Fragrance-free detergent please", submittedAt: "2025-05-09T14:00:00Z", updatedAt: "2025-05-09T14:00:00Z", confirmedByGuest: false, adminNote: "" },
  ],
  forexRequests: [
    { id: "f1", guestId: "g1", guestName: "Abena Mensah", fromCurrency: "USD", fromAmount: 200, toCurrency: "GHS", toAmount: 2800, rate: 14.0, status: "completed", submittedAt: "2025-05-06T09:00:00Z", updatedAt: "2025-05-07T12:00:00Z", adminNote: "Rate from accounts dept", confirmedByGuest: true },
    { id: "f2", guestId: "g3", guestName: "Sarah Johnson", fromCurrency: "GBP", fromAmount: 300, toCurrency: "GHS", toAmount: 5400, rate: 18.0, status: "processing", submittedAt: "2025-05-09T15:00:00Z", updatedAt: "2025-05-09T15:30:00Z", adminNote: "", confirmedByGuest: false },
  ],
  trips: [
    {
      id: "t1",
      title: "Cape Coast Heritage Tour",
      description: "Visit Cape Coast Castle, Kakum National Park canopy walk, and local markets.",
      date: "2025-06-15",
      departureTime: "06:30",
      returnTime: "19:00",
      meetingPoint: "Hotel Lobby",
      capacity: 30,
      status: "upcoming",
      createdAt: "2025-05-01T00:00:00Z",
      registrations: ["g1", "g3"],
      departureRoll: {},
      returnRoll: {},
    },
    {
      id: "t2",
      title: "Accra City Experience",
      description: "Makola Market, National Museum, Kwame Nkrumah Memorial Park, and Arts Centre.",
      date: "2025-06-17",
      departureTime: "08:00",
      returnTime: "17:00",
      meetingPoint: "Main Entrance",
      capacity: 25,
      status: "upcoming",
      createdAt: "2025-05-02T00:00:00Z",
      registrations: ["g2"],
      departureRoll: {},
      returnRoll: {},
    },
  ],
  notifications: [],
  activityLog: [
    { id: "act1", type: "checkin", message: "Abena Mensah checked in at Kempinski Hotel", timestamp: "2025-05-06T07:00:00Z" },
    { id: "act2", type: "laundry", message: "New laundry request from Emmanuel Osei", timestamp: "2025-05-08T11:00:00Z" },
    { id: "act3", type: "forex", message: "Sarah Johnson submitted forex request", timestamp: "2025-05-09T15:00:00Z" },
  ],
};

function loadState() {
  try {
    const saved = localStorage.getItem("hom_data");
    if (saved) return { ...initialState, ...JSON.parse(saved) };
  } catch {}
  return initialState;
}

function reducer(state, action) {
  let next;
  switch (action.type) {
    case "ADD_GUEST":
      next = { ...state, guests: [...state.guests, action.payload] };
      break;
    case "UPDATE_GUEST":
      next = { ...state, guests: state.guests.map(g => g.id === action.payload.id ? { ...g, ...action.payload } : g) };
      break;
    case "UPDATE_ADMIN":
      next = { ...state, admins: state.admins.map(a => a.id === action.payload.id ? { ...a, ...action.payload } : a) };
      break;
    case "ADD_ADMIN":
      next = { ...state, admins: [...state.admins, action.payload] };
      break;
    case "ADD_INVITATION":
      next = { ...state, invitations: [...state.invitations, action.payload] };
      break;
    case "USE_INVITATION":
      next = { ...state, invitations: state.invitations.map(i => i.id === action.payload ? { ...i, used: true } : i) };
      break;
    case "ADD_LAUNDRY":
      next = { ...state, laundryRequests: [...state.laundryRequests, action.payload] };
      break;
    case "UPDATE_LAUNDRY":
      next = { ...state, laundryRequests: state.laundryRequests.map(l => l.id === action.payload.id ? { ...l, ...action.payload } : l) };
      break;
    case "ADD_FOREX":
      next = { ...state, forexRequests: [...state.forexRequests, action.payload] };
      break;
    case "UPDATE_FOREX":
      next = { ...state, forexRequests: state.forexRequests.map(f => f.id === action.payload.id ? { ...f, ...action.payload } : f) };
      break;
    case "ADD_TRIP":
      next = { ...state, trips: [...state.trips, action.payload] };
      break;
    case "UPDATE_TRIP":
      next = { ...state, trips: state.trips.map(t => t.id === action.payload.id ? { ...t, ...action.payload } : t) };
      break;
    case "REGISTER_TRIP":
      next = { ...state, trips: state.trips.map(t => t.id === action.payload.tripId ? { ...t, registrations: [...new Set([...t.registrations, action.payload.guestId])] } : t) };
      break;
    case "UNREGISTER_TRIP":
      next = { ...state, trips: state.trips.map(t => t.id === action.payload.tripId ? { ...t, registrations: t.registrations.filter(id => id !== action.payload.guestId) } : t) };
      break;
    case "SET_ROLL":
      next = { ...state, trips: state.trips.map(t => t.id === action.payload.tripId ? { ...t, [action.payload.rollType]: { ...t[action.payload.rollType], [action.payload.guestId]: action.payload.present } } : t) };
      break;
    case "ADD_ACTIVITY":
      next = { ...state, activityLog: [action.payload, ...state.activityLog].slice(0, 50) };
      break;
    default:
      return state;
  }
  localStorage.setItem("hom_data", JSON.stringify(next));
  return next;
}

export function DataProvider({ children }) {
  const [data, dispatch] = useReducer(reducer, null, loadState);
  return <DataContext.Provider value={{ data, dispatch, HOTELS }}>{children}</DataContext.Provider>;
}

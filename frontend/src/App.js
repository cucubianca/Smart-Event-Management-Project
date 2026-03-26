import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home/Home";
import AttendeeDashboard from "./pages/Attendee/Dashboard";
import OrganizerDashboard from "./pages/Organizer/Dashboard";
import AdminDashboard from "./pages/Admin/Dashboard";
import CreateEvent from "./pages/Organizer/CreateEvent";
import OrganizerManageEvents from "./pages/Organizer/ManageEvents";
import ManageUsers from "./pages/Admin/ManageUsers";
import CreateUser from "./pages/Admin/CreateUser";
import AdminManageEvents from "./pages/Admin/ManageEvents";
import EditEvent from "./pages/Admin/EditEvent";
import EventList from "./pages/Attendee/EventList";
import MyEvents from "./pages/Attendee/MyEvents";
import OrganizerEditEvent from "./pages/Organizer/EditEvent";
import AttendanceInfo from "./pages/Attendee/AttendanceInfo";
import GenerateQrPage from "./pages/Organizer/GenerateQrPage";
import AttendanceDashboard from "./pages/Organizer/AttendanceDashboard";
import AttendanceHistory from "./pages/Attendee/AttendanceHistory";


export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />

        <Route path="/attendee/dashboard" element={<AttendeeDashboard />} />
        <Route path="/attendee/events" element={<EventList />} />
        <Route path="/attendee/my-events" element={<MyEvents />} />
        <Route path="/attendee/attendance-info" element={<AttendanceInfo />} />
        <Route path="/attendee/history" element={<AttendanceHistory />} />

        <Route path="/organizer/dashboard" element={<OrganizerDashboard />} />
        <Route path="/organizer/create-event" element={<CreateEvent />} />
        <Route path="/organizer/manage-events" element={<OrganizerManageEvents />} />
        <Route path="/organizer/edit-event/:id" element={<OrganizerEditEvent />} />
        <Route path="/organizer/generate-qr/:id" element={<GenerateQrPage />} />
        <Route path="/organizer/event/:eventId/attendance" element={<AttendanceDashboard />}/>

        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/manage-users" element={<ManageUsers />} />
        <Route path="/admin/create-user" element={<CreateUser />} />
        <Route path="/admin/manage-events" element={<AdminManageEvents />} />
        <Route path="/admin/edit-event/:id" element={<EditEvent />} />

        
      </Routes>
    </BrowserRouter>
  );
}
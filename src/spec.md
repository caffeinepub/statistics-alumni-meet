# Specification

## Summary
**Goal:** Build a Statistics Alumni Meet event website with public registration, QR ticket generation, attendance tracking via QR scanner, and admin dashboard with analytics.

**Planned changes:**
- Create public registration form collecting name, batch, gender, phone, members count, and notes with mobile-friendly design
- Generate unique Alumni ID (STAT-BATCH-001 format) for each registration
- Generate QR ticket displaying Alumni ID, event details (22 March Sunday, GVNC Self Finance College Seminar Hall, Statistics department), with download and WhatsApp share options
- Implement admin/staff login system with role-based access control
- Build admin dashboard showing total registrations, batch-wise counts, gender-wise breakdown, and attendance statistics
- Create QR scanner page using device camera to scan tickets, display alumni profile, and handle check-in with duplicate prevention and timestamp tracking
- Develop live attendance screen for big display with auto-refresh showing real-time check-ins
- Add QR ticket resend feature using phone number or Alumni ID lookup
- Implement announcement section for admins to post updates visible on public pages
- Add Excel export functionality for all registration and attendance data
- Apply modern statistics theme with analytics-style visual elements throughout the interface

**User-visible outcome:** Alumni can register online, receive a QR ticket they can download or share via WhatsApp, and staff can scan tickets at the event to track attendance. Admins can view comprehensive analytics, manage announcements, and export data. A live screen displays real-time check-ins for event display.

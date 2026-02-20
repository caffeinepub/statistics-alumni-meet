import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type Time = bigint;
export type AlumniId = string;
export interface RegistrationData {
    name: string;
    membersCount: bigint;
    gender: Gender;
    notes: string;
    batch: string;
    phone: string;
}
export interface Announcement {
    id: bigint;
    title: string;
    content: string;
    timestamp: Time;
}
export interface DashboardStats {
    totalAttendees: bigint;
    batchWiseCount: Array<[string, bigint]>;
    genderWiseCount: Array<[string, bigint]>;
    totalRegistrations: bigint;
}
export interface UserProfile {
    name: string;
    role: string;
}
export interface AlumniRecord {
    alumniId: string;
    registration: RegistrationData;
    checkInTimestamp?: Time;
}
export enum Gender {
    other = "other",
    female = "female",
    male = "male"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    checkIn(alumniId: string): Promise<void>;
    createAnnouncement(title: string, content: string): Promise<bigint>;
    deleteAnnouncement(id: bigint): Promise<void>;
    getAllRegistrations(): Promise<Array<AlumniRecord>>;
    getAlumni(alumniId: string): Promise<AlumniRecord | null>;
    getAlumniByPhone(phone: string): Promise<AlumniRecord | null>;
    getAnnouncements(): Promise<Array<Announcement>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getDashboardStats(): Promise<DashboardStats>;
    getRecentCheckIns(limit: bigint): Promise<Array<AlumniRecord>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    register(data: RegistrationData): Promise<AlumniId>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
}

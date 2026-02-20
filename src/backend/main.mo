import Map "mo:core/Map";
import Array "mo:core/Array";
import Time "mo:core/Time";
import Text "mo:core/Text";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  // Initialize the user system state
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  public type AlumniId = Text;

  public type RegistrationData = {
    name : Text;
    batch : Text;
    gender : Gender;
    phone : Text;
    membersCount : Nat;
    notes : Text;
  };

  public type Gender = {
    #male;
    #female;
    #other;
  };

  public type AlumniRecord = {
    registration : RegistrationData;
    alumniId : Text;
    checkInTimestamp : ?Time.Time;
  };

  public type UserProfile = {
    name : Text;
    role : Text;
  };

  public type Announcement = {
    id : Nat;
    title : Text;
    content : Text;
    timestamp : Time.Time;
  };

  public type DashboardStats = {
    totalRegistrations : Nat;
    totalAttendees : Nat;
    batchWiseCount : [(Text, Nat)];
    genderWiseCount : [(Text, Nat)];
  };

  let recordsMap = Map.empty<Text, AlumniRecord>();
  let phoneIndex = Map.empty<Text, Text>();
  let userProfiles = Map.empty<Principal, UserProfile>();
  let announcements = Map.empty<Nat, Announcement>();
  var nextAnnouncementId : Nat = 1;

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  public shared ({ caller }) func register(data : RegistrationData) : async AlumniId {
    let alumniId = generateAlumniId(data.batch);

    if (recordsMap.containsKey(alumniId)) {
      Runtime.trap("Alumni ID already exists. Try again.");
    };

    let record : AlumniRecord = {
      registration = data;
      alumniId;
      checkInTimestamp = null;
    };

    recordsMap.add(alumniId, record);
    phoneIndex.add(data.phone, alumniId);
    alumniId;
  };

  public shared ({ caller }) func checkIn(alumniId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only staff or admin can check in attendees");
    };

    switch (recordsMap.get(alumniId)) {
      case (null) { Runtime.trap("Alumni ID not found") };
      case (?record) {
        if (record.checkInTimestamp != null) {
          Runtime.trap("Already checked in");
        };
        let updated = {
          record with
          checkInTimestamp = ?Time.now();
        };
        recordsMap.add(alumniId, updated);
      };
    };
  };

  public query ({ caller }) func getAlumni(alumniId : Text) : async ?AlumniRecord {
    recordsMap.get(alumniId);
  };

  public query ({ caller }) func getAlumniByPhone(phone : Text) : async ?AlumniRecord {
    switch (phoneIndex.get(phone)) {
      case (null) { null };
      case (?alumniId) { recordsMap.get(alumniId) };
    };
  };

  public query ({ caller }) func getDashboardStats() : async DashboardStats {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only staff or admin can access dashboard");
    };

    var totalRegistrations : Nat = 0;
    var totalAttendees : Nat = 0;
    let batchMap = Map.empty<Text, Nat>();
    var maleCount : Nat = 0;
    var femaleCount : Nat = 0;
    var otherCount : Nat = 0;

    for (record in recordsMap.values()) {
      totalRegistrations += 1;

      if (record.checkInTimestamp != null) {
        totalAttendees += 1;
      };

      let batch = record.registration.batch;
      let currentCount = switch (batchMap.get(batch)) {
        case (null) { 0 };
        case (?count) { count };
      };
      batchMap.add(batch, currentCount + 1);

      switch (record.registration.gender) {
        case (#male) { maleCount += 1 };
        case (#female) { femaleCount += 1 };
        case (#other) { otherCount += 1 };
      };
    };

    let batchWiseCount = batchMap.entries().toArray();
    let genderWiseCount = [
      ("Male", maleCount),
      ("Female", femaleCount),
      ("Other", otherCount),
    ];

    {
      totalRegistrations;
      totalAttendees;
      batchWiseCount;
      genderWiseCount;
    };
  };

  public query ({ caller }) func getAllRegistrations() : async [AlumniRecord] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only staff or admin can export data");
    };
    recordsMap.values().toArray();
  };

  public query ({ caller }) func getRecentCheckIns(limit : Nat) : async [AlumniRecord] {
    let allRecords = recordsMap.values().toArray();
    let checkedIn = allRecords.filter(func(r : AlumniRecord) : Bool { r.checkInTimestamp != null });

    let sorted = checkedIn.sort(
      func(a, b) {
        switch (a.checkInTimestamp, b.checkInTimestamp) {
          case (?timeA, ?timeB) {
            if (timeA > timeB) { #less } else if (timeA < timeB) { #greater } else { #equal };
          };
          case (_) { #equal };
        };
      }
    );

    let rangeEnd = if (limit < sorted.size()) { limit } else { sorted.size() };
    sorted.sliceToArray(0, rangeEnd);
  };

  public shared ({ caller }) func createAnnouncement(title : Text, content : Text) : async Nat {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can create announcements");
    };

    let id = nextAnnouncementId;
    nextAnnouncementId += 1;

    let announcement : Announcement = {
      id;
      title;
      content;
      timestamp = Time.now();
    };

    announcements.add(id, announcement);
    id;
  };

  public shared ({ caller }) func deleteAnnouncement(id : Nat) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can delete announcements");
    };

    announcements.remove(id);
  };

  public query ({ caller }) func getAnnouncements() : async [Announcement] {
    let allAnnouncements = announcements.values().toArray();
    allAnnouncements.sort(
      func(a, b) {
        if (a.timestamp > b.timestamp) { #less } else if (a.timestamp < b.timestamp) { #greater } else { #equal };
      }
    );
  };

  func generateAlumniId(batch : Text) : AlumniId {
    let existingCount = recordsMap.values().foldLeft(0, func(acc, record) {
      acc + (if (record.registration.batch == batch) { 1 } else { 0 });
    });
    let formattedNumber = formatNumber(existingCount + 1);
    "STAT-" # batch # "-" # formattedNumber;
  };

  func formatNumber(number : Nat) : Text {
    if (number < 10) {
      "00" # number.toText();
    } else if (number < 100) {
      "0" # number.toText();
    } else {
      number.toText();
    };
  };
};

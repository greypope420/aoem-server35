import AccessControl "authorization/access-control";
import UserApproval "user-approval/approval";
import BlobMixin "blob-storage/Mixin";
import Storage "blob-storage/Storage";
import Map "mo:core/Map";
import Array "mo:core/Array";
import Text "mo:core/Text";
import Order "mo:core/Order";
import Int "mo:core/Int";
import Time "mo:core/Time";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Nat "mo:core/Nat";
import Iter "mo:core/Iter";
import List "mo:core/List";

actor {
  include BlobMixin();

  //------------------------------------------
  // Data Types and Comparison Modules
  //------------------------------------------

  type Alliance = {
    #KNY;
    #DXR;
  };

  module Alliance {
    public func compare(a1 : Alliance, a2 : Alliance) : Order.Order {
      switch (a1, a2) {
        case (#KNY, #KNY) { #equal };
        case (#KNY, #DXR) { #less };
        case (#DXR, #KNY) { #greater };
        case (#DXR, #DXR) { #equal };
      };
    };
  };

  type UserProfile = {
    name : Text;
    alliance : Alliance;
    missedBOD : Nat;
    missedWonder : Nat;
    zeroedDuringEvent : Nat;
  };

  module UserProfile {
    public func compare(p1 : UserProfile, p2 : UserProfile) : Order.Order {
      switch (Text.compare(p1.name, p2.name)) {
        case (#equal) { Alliance.compare(p1.alliance, p2.alliance) };
        case (order) { order };
      };
    };
  };

  type UserRole = {
    #user;
    #admin;
    #superUser;
  };

  module UserRole {
    public func compare(r1 : UserRole, r2 : UserRole) : Order.Order {
      switch (r1, r2) {
        case (#user, #user) { #equal };
        case (#user, _) { #less };
        case (#admin, #user) { #greater };
        case (#admin, #admin) { #equal };
        case (#admin, #superUser) { #less };
        case (#superUser, #superUser) { #equal };
        case (#superUser, _) { #greater };
      };
    };
  };

  type RankPosition = Nat;

  type RequestStatus = {
    #pending;
    #approved;
    #denied;
  };

  module RequestStatus {
    public func compare(s1 : RequestStatus, s2 : RequestStatus) : Order.Order {
      switch (s1, s2) {
        case (#pending, #pending) { #equal };
        case (#pending, _) { #less };
        case (#approved, #pending) { #greater };
        case (#approved, #approved) { #equal };
        case (#approved, #denied) { #less };
        case (#denied, #denied) { #equal };
        case (#denied, _) { #greater };
      };
    };
  };

  type RankRequest = {
    user : Principal;
    desiredHero : Text;
    rankPosition : RankPosition;
    status : RequestStatus;
    reason : ?Text;
    timestamp : Time.Time;
    isAdminRequest : Bool;
  };

  module RankRequest {
    public func compare(r1 : RankRequest, r2 : RankRequest) : Order.Order {
      switch (Int.compare(r1.timestamp, r2.timestamp)) {
        case (#equal) { RequestStatus.compare(r1.status, r2.status) };
        case (order) { order };
      };
    };
  };

  type NavigationItem = {
    id : Text;
    navLabel : Text;
    url : Text;
    position : Int;
    visible : Bool;
    parentId : ?Text;
  };

  module NavigationItem {
    public func compareByPosition(a : NavigationItem, b : NavigationItem) : Order.Order {
      Int.compare(a.position, b.position);
    };
  };

  type ContentCategory = {
    #faq;
    #guide;
    #html;
  };

  module ContentCategory {
    public func compare(c1 : ContentCategory, c2 : ContentCategory) : Order.Order {
      switch (c1, c2) {
        case (#faq, #faq) { #equal };
        case (#faq, _) { #less };
        case (#guide, #faq) { #greater };
        case (#guide, #guide) { #equal };
        case (#guide, #html) { #less };
        case (#html, #html) { #equal };
        case (#html, _) { #greater };
      };
    };
  };

  type ContentPage = {
    title : Text;
    content : Text;
    language : Text;
    category : ContentCategory;
    images : [Storage.ExternalBlob];
    isHtmlContent : Bool;
  };

  module ContentPage {
    public func compareByTitle(p1 : ContentPage, p2 : ContentPage) : Order.Order {
      Text.compare(p1.title, p2.title);
    };

    public func compareByLanguage(p1 : ContentPage, p2 : ContentPage) : Order.Order {
      Text.compare(p1.language, p2.language);
    };
  };

  type ContentPageResult = {
    #ok : ContentPage;
    #notFound : {
      title : Text;
      message : Text;
      suggestedPages : [Text];
    };
    #error : Text;
  };

  type ChatMessage = {
    id : Nat;
    sender : Principal;
    content : Text;
    images : [Storage.ExternalBlob];
    timestamp : Time.Time;
    isDeleted : Bool;
  };

  type Thread = {
    id : Nat;
    title : Text;
    content : Text;
    images : [Storage.ExternalBlob];
    creator : Principal;
    timestamp : Time.Time;
    isClosed : Bool;
  };

  type ThreadReply = {
    id : Nat;
    threadId : Nat;
    content : Text;
    images : [Storage.ExternalBlob];
    sender : Principal;
    timestamp : Time.Time;
    isDeleted : Bool;
  };

  //------------------------------------------
  // Persistent State
  //------------------------------------------

  let accessControlState = AccessControl.initState();
  let approvalState = UserApproval.initState(accessControlState);
  let userProfiles = Map.empty<Principal, UserProfile>();
  let rankRequests = Map.empty<Principal, RankRequest>();
  let contentPages = Map.empty<Text, ContentPage>();
  let navigationState = Map.empty<Text, NavigationItem>();
  let roleRequests = Map.empty<Principal, UserRole>();
  let customUserRoles = Map.empty<Principal, UserRole>();
  let chatMessages = Map.empty<Nat, ChatMessage>();
  let threads = Map.empty<Nat, Thread>();
  let threadReplies = Map.empty<Nat, ThreadReply>();

  var systemInitialized = false;
  var nextChatMessageId = 1;
  var nextThreadId = 1;
  var nextReplyId = 1;

  //------------------------------------------
  // Helper Functions
  //------------------------------------------

  private func isSuperUser(caller : Principal) : Bool {
    if (caller.isAnonymous()) {
      return false;
    };
    switch (customUserRoles.get(caller)) {
      case (?#superUser) {
        UserApproval.isApproved(approvalState, caller);
      };
      case (_) { false };
    };
  };

  private func isAdminOrSuperUser(caller : Principal) : Bool {
    if (caller.isAnonymous()) {
      return false;
    };
    switch (customUserRoles.get(caller)) {
      case (?#admin) {
        UserApproval.isApproved(approvalState, caller);
      };
      case (?#superUser) {
        UserApproval.isApproved(approvalState, caller);
      };
      case (_) { false };
    };
  };

  private func getCustomUserRoleWithFallback(caller : Principal) : UserRole {
    if (caller.isAnonymous()) {
      return #user;
    };
    switch (customUserRoles.get(caller)) {
      case (?role) {
        if (UserApproval.isApproved(approvalState, caller)) {
          role;
        } else {
          #user;
        };
      };
      case (null) { #user };
    };
  };

  private func doesSuperUserExist() : Bool {
    for ((principal, role) in customUserRoles.entries()) {
      if (role == #superUser and UserApproval.isApproved(approvalState, principal)) {
        return true;
      };
    };
    false;
  };

  private func getSuggestedPages() : [Text] {
    let allPages = contentPages.keys().toArray();
    let visiblePages = allPages.filter(func(title) {
      switch (contentPages.get(title)) {
        case (?page) { page.category == #html or page.category == #guide };
        case (null) { false };
      };
    });

    if (visiblePages.size() > 5) {
      visiblePages.sliceToArray(0, 5);
    } else {
      visiblePages;
    };
  };

  private func validateContentPage(page : ContentPage) : Bool {
    if (page.title.size() == 0) { return false };
    if (page.content.size() == 0) { return false };
    true;
  };

  //------------------------------------------
  // System Initialization
  //------------------------------------------

  public shared ({ caller }) func initializeAccessControl() : async () {
    if (caller.isAnonymous()) {
      return;
    };

    if (systemInitialized and doesSuperUserExist()) {
      AccessControl.initialize(accessControlState, caller);
      return;
    };

    if (not systemInitialized or not doesSuperUserExist()) {
      AccessControl.initialize(accessControlState, caller);
      customUserRoles.add(caller, #superUser);
      UserApproval.setApproval(approvalState, caller, #approved);
      AccessControl.assignRole(accessControlState, caller, caller, #admin);
      systemInitialized := true;
    };
  };

  //------------------------------------------
  // Base Access Control Functions
  //------------------------------------------

  public query ({ caller }) func getCallerUserRole() : async AccessControl.UserRole {
    AccessControl.getUserRole(accessControlState, caller);
  };

  public shared ({ caller }) func assignCallerUserRole(user : Principal, role : AccessControl.UserRole) : async () {
    AccessControl.assignRole(accessControlState, caller, user, role);
  };

  public query ({ caller }) func isCallerAdmin() : async Bool {
    AccessControl.isAdmin(accessControlState, caller);
  };

  //------------------------------------------
  // Approval and Role Management
  //------------------------------------------

  public query ({ caller }) func isCallerApproved() : async Bool {
    if (caller.isAnonymous()) {
      return false;
    };

    let actuallyApproved = UserApproval.isApproved(approvalState, caller);

    if (actuallyApproved) { return true };

    switch (customUserRoles.get(caller)) {
      case (null) { true };
      case (?_) { false };
    };
  };

  public shared ({ caller }) func requestApproval() : async () {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous users cannot request approval");
    };
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can request approval");
    };
    UserApproval.requestApproval(approvalState, caller);
  };

  public shared ({ caller }) func setApproval(user : Principal, status : UserApproval.ApprovalStatus) : async () {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous users cannot set approval");
    };
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    if (not isAdminOrSuperUser(caller)) {
      Runtime.trap("Unauthorized: Only admins and super users can set approval status");
    };
    UserApproval.setApproval(approvalState, user, status);
  };

  public query ({ caller }) func listApprovals() : async [UserApproval.UserApprovalInfo] {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous users cannot list approvals");
    };
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    if (not isAdminOrSuperUser(caller)) {
      Runtime.trap("Unauthorized: Only admins and super users can list approvals");
    };
    UserApproval.listApprovals(approvalState);
  };

  public query ({ caller }) func getCallerCustomRole() : async UserRole {
    if (caller.isAnonymous()) {
      return #user;
    };
    getCustomUserRoleWithFallback(caller);
  };

  public query func isFirstDeployment() : async Bool {
    not doesSuperUserExist();
  };

  //------------------------------------------
  // User Profile Management
  //------------------------------------------

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous users cannot view profiles");
    };
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous users cannot view profiles");
    };
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view profiles");
    };
    // Allow viewing any user's profile for authenticated users (needed for displaying usernames in chat, threads, rankings)
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous users cannot save profiles");
    };
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  public query ({ caller }) func getAllUserProfiles() : async [UserProfile] {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous users cannot view all profiles");
    };
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    if (not isAdminOrSuperUser(caller)) {
      Runtime.trap("Unauthorized: Only admins and super users can view all user profiles");
    };
    userProfiles.values().toArray().sort();
  };

  public query ({ caller }) func getUserProfilesByAlliance(alliance : Alliance) : async [UserProfile] {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous users cannot view profiles by alliance");
    };
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    if (not isAdminOrSuperUser(caller)) {
      Runtime.trap("Unauthorized: Only admins and super users can view user profiles by alliance");
    };
    userProfiles.values().toArray().filter(func(p) { p.alliance == alliance }).sort();
  };

  //------------------------------------------
  // User Name Editing Functionality
  //------------------------------------------

  public shared ({ caller }) func updateUserName(newName : Text) : async () {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous users cannot update names");
    };
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can update their names");
    };

    if (newName.size() == 0) {
      Runtime.trap("Name cannot be empty");
    };

    if (newName.size() > 50) {
      Runtime.trap("Name must be 50 characters or less");
    };

    switch (userProfiles.get(caller)) {
      case (?profile) {
        let updatedProfile = { profile with name = newName };
        userProfiles.add(caller, updatedProfile);
      };
      case (null) {
        Runtime.trap("User profile not found");
      };
    };
  };

  //------------------------------------------
  // User Tracking Counters (Admin/Super User)
  //------------------------------------------

  public shared ({ caller }) func incrementUserCounter(user : Principal, counterType : { #missedBOD; #missedWonder; #zeroedDuringEvent }) : async () {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous users cannot modify counters");
    };
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    if (not isAdminOrSuperUser(caller)) {
      Runtime.trap("Unauthorized: Only admins and super users can modify user tracking counters");
    };

    switch (userProfiles.get(user)) {
      case (?profile) {
        let updatedProfile = switch (counterType) {
          case (#missedBOD) {
            {
              profile with
              missedBOD = profile.missedBOD + 1;
            };
          };
          case (#missedWonder) {
            {
              profile with
              missedWonder = profile.missedWonder + 1;
            };
          };
          case (#zeroedDuringEvent) {
            {
              profile with
              zeroedDuringEvent = profile.zeroedDuringEvent + 1;
            };
          };
        };
        userProfiles.add(user, updatedProfile);
      };
      case (null) {
        Runtime.trap("User profile not found");
      };
    };
  };

  public shared ({ caller }) func decrementUserCounter(user : Principal, counterType : { #missedBOD; #missedWonder; #zeroedDuringEvent }) : async () {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous users cannot modify counters");
    };
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    if (not isAdminOrSuperUser(caller)) {
      Runtime.trap("Unauthorized: Only admins and super users can modify user tracking counters");
    };

    switch (userProfiles.get(user)) {
      case (?profile) {
        let updatedProfile = switch (counterType) {
          case (#missedBOD) {
            {
              profile with
              missedBOD = if (profile.missedBOD > 0) { profile.missedBOD - 1 } else { 0 };
            };
          };
          case (#missedWonder) {
            {
              profile with
              missedWonder = if (profile.missedWonder > 0) { profile.missedWonder - 1 } else { 0 };
            };
          };
          case (#zeroedDuringEvent) {
            {
              profile with
              zeroedDuringEvent = if (profile.zeroedDuringEvent > 0) {
                profile.zeroedDuringEvent - 1;
              } else { 0 };
            };
          };
        };
        userProfiles.add(user, updatedProfile);
      };
      case (null) {
        Runtime.trap("User profile not found");
      };
    };
  };

  public shared ({ caller }) func setUserCounter(user : Principal, counterType : { #missedBOD; #missedWonder; #zeroedDuringEvent }, value : Nat) : async () {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous users cannot modify counters");
    };
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    if (not isAdminOrSuperUser(caller)) {
      Runtime.trap("Unauthorized: Only admins and super users can modify user tracking counters");
    };

    switch (userProfiles.get(user)) {
      case (?profile) {
        let updatedProfile = switch (counterType) {
          case (#missedBOD) {
            {
              profile with
              missedBOD = value;
            };
          };
          case (#missedWonder) {
            {
              profile with
              missedWonder = value;
            };
          };
          case (#zeroedDuringEvent) {
            {
              profile with
              zeroedDuringEvent = value;
            };
          };
        };
        userProfiles.add(user, updatedProfile);
      };
      case (null) {
        Runtime.trap("User profile not found");
      };
    };
  };

  //------------------------------------------
  // All Users Management (Unified Access)
  //------------------------------------------

  public type AllUsersEntry = {
    principal : Principal;
    name : Text;
    role : UserRole;
    alliance : Alliance;
    isApproved : Bool;
    pendingRoleRequest : ?UserRole;
    missedBOD : Nat;
    missedWonder : Nat;
    zeroedDuringEvent : Nat;
  };

  public query ({ caller }) func getAllUsers() : async [AllUsersEntry] {
    // Allow all user types to access All Users page (guest, user, admin, super user)
    var entries : [AllUsersEntry] = [];

    for ((principal, profile) in userProfiles.entries()) {
      let role = getCustomUserRoleWithFallback(principal);
      let isApproved = UserApproval.isApproved(approvalState, principal);
      let pendingRoleRequest = roleRequests.get(principal);

      let entry : AllUsersEntry = {
        principal;
        name = profile.name;
        role;
        alliance = profile.alliance;
        isApproved;
        pendingRoleRequest;
        missedBOD = profile.missedBOD;
        missedWonder = profile.missedWonder;
        zeroedDuringEvent = profile.zeroedDuringEvent;
      };

      entries := entries.concat(Array.singleton(entry));
    };

    entries;
  };

  //------------------------------------------
  // Role Request Management
  //------------------------------------------

  public shared ({ caller }) func requestRoleChange(desiredRole : UserRole) : async () {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous users cannot request role changes");
    };
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can request role changes");
    };
    roleRequests.add(caller, desiredRole);
  };

  // Exclusively Super User Functions (no longer Admin/Super User Shared)
  public shared ({ caller }) func approveRoleRequest(user : Principal) : async () {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous users cannot approve role requests");
    };
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    if (not isSuperUser(caller)) {
      Runtime.trap("Unauthorized: Only super users can directly approve role requests");
    };

    switch (roleRequests.get(user)) {
      case (?requestedRole) {
        customUserRoles.add(user, requestedRole);
        UserApproval.setApproval(approvalState, user, #approved);
        roleRequests.remove(user);
      };
      case (null) {
        Runtime.trap("No pending role request for this user");
      };
    };
  };

  public shared ({ caller }) func denyRoleRequest(user : Principal) : async () {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous users cannot deny role requests");
    };
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    if (not isSuperUser(caller)) {
      Runtime.trap("Unauthorized: Only super users can directly deny role requests");
    };

    roleRequests.remove(user);
  };

  //------------------------------------------
  // Direct User Modification (Super User Only)
  //------------------------------------------

  public shared ({ caller }) func setUserRole(user : Principal, role : UserRole) : async () {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous users cannot modify user roles");
    };
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    if (not isSuperUser(caller)) {
      Runtime.trap("Unauthorized: Only super users can directly modify user roles");
    };
    customUserRoles.add(user, role);
  };

  public shared ({ caller }) func setUserApprovalStatus(user : Principal, approved : Bool) : async () {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous users cannot modify approval status");
    };
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    if (not isSuperUser(caller)) {
      Runtime.trap("Unauthorized: Only super users can directly modify approval status");
    };
    if (approved) {
      UserApproval.setApproval(approvalState, user, #approved);
    } else {
      UserApproval.setApproval(approvalState, user, #pending);
    };
  };

  //------------------------------------------
  // Rank Request Management
  //------------------------------------------

  public shared ({ caller }) func createRankRequest(desiredHero : Text, rankPosition : RankPosition) : async () {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous users cannot create rank requests");
    };
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can create rank requests");
    };

    if (rankPosition < 1 or rankPosition > 10) {
      Runtime.trap("Invalid rank position: must be between 1 and 10");
    };

    let isAdmin = isAdminOrSuperUser(caller);

    let request : RankRequest = {
      user = caller;
      desiredHero;
      rankPosition;
      status = #pending;
      reason = null;
      timestamp = Time.now();
      isAdminRequest = isAdmin;
    };

    rankRequests.add(caller, request);
  };

  public shared ({ caller }) func updateRankRequest(desiredHero : Text, rankPosition : RankPosition) : async () {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous users cannot update rank requests");
    };
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can update rank requests");
    };

    if (rankPosition < 1 or rankPosition > 10) {
      Runtime.trap("Invalid rank position: must be between 1 and 10");
    };

    switch (rankRequests.get(caller)) {
      case (?existingRequest) {
        if (existingRequest.status != #pending) {
          Runtime.trap("Cannot update request that has already been processed");
        };

        let updatedRequest : RankRequest = {
          user = existingRequest.user;
          desiredHero;
          rankPosition;
          status = existingRequest.status;
          reason = existingRequest.reason;
          timestamp = existingRequest.timestamp;
          isAdminRequest = existingRequest.isAdminRequest;
        };

        rankRequests.add(caller, updatedRequest);
      };
      case (null) {
        Runtime.trap("No rank request found to update");
      };
    };
  };

  public shared ({ caller }) func deleteRankRequest(user : Principal) : async () {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous users cannot delete rank requests");
    };
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can delete rank requests");
    };

    if (caller != user and not isAdminOrSuperUser(caller)) {
      Runtime.trap("Unauthorized: Can only delete your own request or must be admin/super user");
    };

    switch (rankRequests.get(user)) {
      case (?_) {
        rankRequests.remove(user);
      };
      case (null) {
        Runtime.trap("No rank request found to delete");
      };
    };
  };

  public shared ({ caller }) func approveRankRequest(user : Principal, reason : ?Text) : async () {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous users cannot approve rank requests");
    };
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    if (not isAdminOrSuperUser(caller)) {
      Runtime.trap("Unauthorized: Only admins and super users can approve rank requests");
    };

    switch (rankRequests.get(user)) {
      case (?request) {
        let approvedRequest : RankRequest = {
          user = request.user;
          desiredHero = request.desiredHero;
          rankPosition = request.rankPosition;
          status = #approved;
          reason;
          timestamp = request.timestamp;
          isAdminRequest = request.isAdminRequest;
        };
        rankRequests.add(user, approvedRequest);
      };
      case (null) {
        Runtime.trap("No rank request found to approve");
      };
    };
  };

  public shared ({ caller }) func denyRankRequest(user : Principal, reason : ?Text) : async () {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous users cannot deny rank requests");
    };
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    if (not isAdminOrSuperUser(caller)) {
      Runtime.trap("Unauthorized: Only admins and super users can deny rank requests");
    };

    switch (rankRequests.get(user)) {
      case (?request) {
        let deniedRequest : RankRequest = {
          user = request.user;
          desiredHero = request.desiredHero;
          rankPosition = request.rankPosition;
          status = #denied;
          reason;
          timestamp = request.timestamp;
          isAdminRequest = request.isAdminRequest;
        };
        rankRequests.add(user, deniedRequest);
      };
      case (null) {
        Runtime.trap("No rank request found to deny");
      };
    };
  };

  public shared ({ caller }) func addUserToApprovedRanking(user : Principal, desiredHero : Text, rankPosition : RankPosition, reason : ?Text) : async () {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous users cannot add users to rankings");
    };
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    if (not isAdminOrSuperUser(caller)) {
      Runtime.trap("Unauthorized: Only admins and super users can directly add users to approved rankings");
    };

    if (rankPosition < 1 or rankPosition > 10) {
      Runtime.trap("Invalid rank position: must be between 1 and 10");
    };

    switch (userProfiles.get(user)) {
      case (null) {
        Runtime.trap("User profile not found");
      };
      case (?_) {
        let approvedRequest : RankRequest = {
          user;
          desiredHero;
          rankPosition;
          status = #approved;
          reason;
          timestamp = Time.now();
          isAdminRequest = true;
        };
        rankRequests.add(user, approvedRequest);
      };
    };
  };

  public shared ({ caller }) func removeUserFromApprovedRanking(user : Principal) : async () {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous users cannot remove users from rankings");
    };
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    if (not isAdminOrSuperUser(caller)) {
      Runtime.trap("Unauthorized: Only admins and super users can remove users from approved rankings");
    };

    switch (rankRequests.get(user)) {
      case (?request) {
        if (request.status == #approved) {
          rankRequests.remove(user);
        } else {
          Runtime.trap("User is not in approved rankings");
        };
      };
      case (null) {
        Runtime.trap("No rank request found for this user");
      };
    };
  };

  public query ({ caller }) func getMyRankRequest() : async ?RankRequest {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous users cannot view rank requests");
    };
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view rank requests");
    };
    rankRequests.get(caller);
  };

  public query ({ caller }) func getAllRankRequests() : async [RankRequest] {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous users cannot view all rank requests");
    };
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    if (not isAdminOrSuperUser(caller)) {
      Runtime.trap("Unauthorized: Only admins and super users can view all rank requests");
    };
    rankRequests.values().toArray().sort();
  };

  public query ({ caller }) func getPendingRankRequests() : async [RankRequest] {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous users cannot view pending rank requests");
    };
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    if (not isAdminOrSuperUser(caller)) {
      Runtime.trap("Unauthorized: Only admins and super users can view pending rank requests");
    };
    rankRequests.values().toArray().filter(func(r) { r.status == #pending }).sort();
  };

  public query func getApprovedRankRequests() : async [RankRequest] {
    // Public access - no authentication required
    rankRequests.values().toArray().filter(func(r) { r.status == #approved }).sort();
  };

  //------------------------------------------
  // Content Management (Super User Only)
  //------------------------------------------

  public shared ({ caller }) func createContentPage(
    title : Text,
    content : Text,
    language : Text,
    category : ContentCategory,
    images : [Storage.ExternalBlob],
    isHtmlContent : Bool
  ) : async () {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous users cannot create content pages");
    };
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    if (not isSuperUser(caller)) {
      Runtime.trap("Unauthorized: Only super users can create content pages");
    };

    let page : ContentPage = {
      title;
      content;
      language;
      category;
      images;
      isHtmlContent;
    };

    if (not validateContentPage(page)) {
      Runtime.trap("Invalid content page: title and content cannot be empty");
    };

    contentPages.add(title, page);
  };

  public shared ({ caller }) func updateContentPage(
    title : Text,
    content : Text,
    language : Text,
    category : ContentCategory,
    images : [Storage.ExternalBlob],
    isHtmlContent : Bool
  ) : async () {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous users cannot update content pages");
    };
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    if (not isSuperUser(caller)) {
      Runtime.trap("Unauthorized: Only super users can update content pages");
    };

    let page : ContentPage = {
      title;
      content;
      language;
      category;
      images;
      isHtmlContent;
    };

    if (not validateContentPage(page)) {
      Runtime.trap("Invalid content page: title and content cannot be empty");
    };

    contentPages.add(title, page);
  };

  public shared ({ caller }) func deleteContentPage(title : Text) : async () {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous users cannot delete content pages");
    };
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    if (not isSuperUser(caller)) {
      Runtime.trap("Unauthorized: Only super users can delete content pages");
    };
    contentPages.remove(title);
  };

  public query func getContentPage(title : Text) : async ContentPageResult {
    // Public access - no authentication required
    switch (contentPages.get(title)) {
      case (?page) {
        if (validateContentPage(page)) {
          #ok(page);
        } else {
          #error("Content page validation failed: corrupted or malformed content");
        };
      };
      case (null) {
        let suggestedPages = getSuggestedPages();
        #notFound({
          title = "Page Not Found";
          message = "The requested page '" # title # "' could not be found. It may have been deleted or moved. Please check the navigation menu or try one of the suggested pages below.";
          suggestedPages;
        });
      };
    };
  };

  public query func getAllContentPages() : async [ContentPage] {
    // Public access - no authentication required
    contentPages.values().toArray().sort(ContentPage.compareByTitle);
  };

  public query func getContentPagesByCategory(category : ContentCategory) : async [ContentPage] {
    // Public access - no authentication required
    contentPages.values().toArray().filter(func(p) { p.category == category }).sort(ContentPage.compareByTitle);
  };

  public query func getContentPagesByLanguage(language : Text) : async [ContentPage] {
    // Public access - no authentication required
    contentPages.values().toArray().filter(func(p) { p.language == language }).sort(ContentPage.compareByTitle);
  };

  //------------------------------------------
  // Navigation Management (Super User Only)
  //------------------------------------------

  public shared ({ caller }) func saveNavigationItem(item : NavigationItem) : async () {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous users cannot manage navigation");
    };
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    if (not isSuperUser(caller)) {
      Runtime.trap("Unauthorized: Only super users can manage navigation");
    };
    navigationState.add(item.id, item);
  };

  public shared ({ caller }) func deleteNavigationItem(id : Text) : async () {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous users cannot manage navigation");
    };
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    if (not isSuperUser(caller)) {
      Runtime.trap("Unauthorized: Only super users can manage navigation");
    };
    navigationState.remove(id);
  };

  public shared ({ caller }) func updateNavigationOrder(items : [NavigationItem]) : async () {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous users cannot manage navigation");
    };
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    if (not isSuperUser(caller)) {
      Runtime.trap("Unauthorized: Only super users can manage navigation");
    };

    for (item in items.vals()) {
      navigationState.add(item.id, item);
    };
  };

  public query func getNavigationItems() : async [NavigationItem] {
    // Public access - no authentication required
    navigationState.values().toArray().sort(NavigationItem.compareByPosition);
  };

  public query func getVisibleNavigationItems() : async [NavigationItem] {
    // Public access - no authentication required
    navigationState.values().toArray().filter(func(item) { item.visible }).sort(NavigationItem.compareByPosition);
  };

  //------------------------------------------
  // Weekly Reset Functionality (Admin/Super User)
  //------------------------------------------

  public shared ({ caller }) func resetWeeklyRankRequests() : async () {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous users cannot reset weekly rank requests");
    };
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    if (not isAdminOrSuperUser(caller)) {
      Runtime.trap("Unauthorized: Only admins and super users can reset weekly rank requests");
    };

    for ((user, _) in rankRequests.entries()) {
      rankRequests.remove(user);
    };
  };

  //------------------------------------------
  // Chat System
  //------------------------------------------

  public query ({ caller }) func getAllChatMessages() : async [ChatMessage] {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous users cannot view chat messages");
    };
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view chat messages");
    };
    let messages = chatMessages.values().toArray();
    messages.filter(func(m) { not m.isDeleted });
  };

  public shared ({ caller }) func createChatMessage(content : Text, images : [Storage.ExternalBlob]) : async () {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous users cannot post messages");
    };
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can post messages");
    };

    let message : ChatMessage = {
      id = nextChatMessageId;
      sender = caller;
      content;
      images;
      timestamp = Time.now();
      isDeleted = false;
    };

    chatMessages.add(nextChatMessageId, message);
    nextChatMessageId += 1;
  };

  public shared ({ caller }) func deleteChatMessage(messageId : Nat) : async () {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous users cannot delete messages");
    };
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can delete messages");
    };

    switch (chatMessages.get(messageId)) {
      case (?message) {
        if (caller != message.sender and not isAdminOrSuperUser(caller)) {
          Runtime.trap("Unauthorized: Can only delete your own messages or must be admin/super user");
        };
        let updatedMessage = { message with isDeleted = true };
        chatMessages.add(messageId, updatedMessage);
      };
      case (null) {
        Runtime.trap("Message not found");
      };
    };
  };

  //------------------------------------------
  // Threads System
  //------------------------------------------

  public query ({ caller }) func getAllThreads() : async [Thread] {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous users cannot view threads");
    };
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view threads");
    };
    let threadsArray = threads.values().toArray();
    threadsArray.filter(func(t) { not t.isClosed });
  };

  public shared ({ caller }) func createThread(title : Text, content : Text, images : [Storage.ExternalBlob]) : async () {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous users cannot create threads");
    };
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can create threads");
    };

    let thread : Thread = {
      id = nextThreadId;
      title;
      content;
      images;
      creator = caller;
      timestamp = Time.now();
      isClosed = false;
    };

    threads.add(nextThreadId, thread);
    nextThreadId += 1;
  };

  public shared ({ caller }) func closeThread(threadId : Nat) : async () {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous users cannot close threads");
    };
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    if (not isAdminOrSuperUser(caller)) {
      Runtime.trap("Unauthorized: Only admins and super users can close threads");
    };

    switch (threads.get(threadId)) {
      case (?thread) {
        let updatedThread = { thread with isClosed = true };
        threads.add(threadId, updatedThread);
      };
      case (null) {
        Runtime.trap("Thread not found");
      };
    };
  };

  public shared ({ caller }) func deleteThread(threadId : Nat) : async () {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous users cannot delete threads");
    };
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    if (not isAdminOrSuperUser(caller)) {
      Runtime.trap("Unauthorized: Only admins and super users can delete threads");
    };

    switch (threads.get(threadId)) {
      case (?_thread) {
        threads.remove(threadId);
      };
      case (null) {
        Runtime.trap("Thread not found");
      };
    };
  };

  //------------------------------------------
  // Thread Replies
  //------------------------------------------

  public query ({ caller }) func getRepliesForThread(threadId : Nat) : async [ThreadReply] {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous users cannot view thread replies");
    };
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view thread replies");
    };
    threadReplies.values().toArray().filter(func(r) { r.threadId == threadId and not r.isDeleted });
  };

  public shared ({ caller }) func createReply(threadId : Nat, content : Text, images : [Storage.ExternalBlob]) : async () {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous users cannot create replies");
    };
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can create replies");
    };

    switch (threads.get(threadId)) {
      case (?_) {
        let reply : ThreadReply = {
          id = nextReplyId;
          threadId;
          content;
          images;
          sender = caller;
          timestamp = Time.now();
          isDeleted = false;
        };
        threadReplies.add(nextReplyId, reply);
        nextReplyId += 1;
      };
      case (null) {
        Runtime.trap("Thread not found");
      };
    };
  };

  public shared ({ caller }) func deleteReply(replyId : Nat) : async () {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous users cannot delete replies");
    };
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can delete replies");
    };

    switch (threadReplies.get(replyId)) {
      case (?reply) {
        if (caller != reply.sender and not isAdminOrSuperUser(caller)) {
          Runtime.trap("Unauthorized: Can only delete your own replies or must be admin/super user");
        };
        let updatedReply = { reply with isDeleted = true };
        threadReplies.add(replyId, updatedReply);
      };
      case (null) {
        Runtime.trap("Reply not found");
      };
    };
  };

  //------------------------------------------
  // System Health Check
  //------------------------------------------

  public query func healthCheck() : async Bool {
    // Public access - no authentication required
    true;
  };

  //------------------------------------------
  // Custom Page Navigation Fixes
  //------------------------------------------

  public query func getCustomPage(title : Text) : async ContentPageResult {
    // Public access - no authentication required
    switch (contentPages.get(title)) {
      case (?page) {
        if (validateContentPage(page)) {
          #ok(page);
        } else {
          #error("Content page validation failed: corrupted or malformed content");
        };
      };
      case (null) {
        let suggestedPages = getSuggestedPages();
        #notFound({
          title = "Page Not Found";
          message = "The requested page could not be found. " # "Please check the navigation menu or try one of the " # "suggested pages below.";
          suggestedPages;
        });
      };
    };
  };

  public query func getAllCustomPages() : async [ContentPage] {
    // Public access - no authentication required
    contentPages.values().toArray().filter(
      func(page) {
        (page.category == #html or page.category == #guide) and page.isHtmlContent
      }
    ).sort(ContentPage.compareByTitle);
  };

  public query func getOrderedNavigation() : async [NavigationItem] {
    // Public access - no authentication required
    navigationState.values().toArray().sort(NavigationItem.compareByPosition);
  };

  public query ({ caller }) func validatePageAccess(title : Text) : async Bool {
    // Public access - no authentication required (validation only)
    switch (contentPages.get(title)) {
      case (?page) { page.category == #html or page.category == #guide };
      case (null) { false };
    };
  };
};


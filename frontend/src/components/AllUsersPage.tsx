import { useState, useMemo } from 'react';
import { 
  useGetAllUsers, 
  useApproveRoleRequest, 
  useDenyRoleRequest,
  useGetCallerCustomRole,
  useSetUserRole,
  useSetUserApprovalStatus,
  useIncrementUserCounter,
  useDecrementUserCounter
} from '../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { UserRole, Alliance, Variant_missedBOD_zeroedDuringEvent_missedWonder } from '../backend';
import { CheckCircle, XCircle, Search, ArrowUpDown, MoreVertical, Shield, User, Crown, Plus, Minus } from 'lucide-react';
import { toast } from 'sonner';

type SortField = 'name' | 'role' | 'alliance' | 'approval' | 'missedBOD' | 'missedWonder' | 'zeroedDuringEvent';
type SortDirection = 'asc' | 'desc';

export default function AllUsersPage() {
  const { data: users, isLoading } = useGetAllUsers();
  const { data: customRole } = useGetCallerCustomRole();
  const approveRole = useApproveRoleRequest();
  const denyRole = useDenyRoleRequest();
  const setUserRole = useSetUserRole();
  const setUserApproval = useSetUserApprovalStatus();
  const incrementCounter = useIncrementUserCounter();
  const decrementCounter = useDecrementUserCounter();

  const isSuperUser = customRole === UserRole.superUser;
  const isAdminOrSuperUser = customRole === UserRole.admin || customRole === UserRole.superUser;

  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [allianceFilter, setAllianceFilter] = useState<string>('all');
  const [approvalFilter, setApprovalFilter] = useState<string>('all');
  const [sortField, setSortField] = useState<SortField>('name');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const handleApproveRole = async (principal: any) => {
    try {
      await approveRole.mutateAsync(principal);
      toast.success('Role request approved');
    } catch (error) {
      toast.error('Failed to approve role request');
      console.error(error);
    }
  };

  const handleDenyRole = async (principal: any) => {
    try {
      await denyRole.mutateAsync(principal);
      toast.success('Role request denied');
    } catch (error) {
      toast.error('Failed to deny role request');
      console.error(error);
    }
  };

  const handleDirectSetRole = async (principal: any, role: UserRole) => {
    try {
      await setUserRole.mutateAsync({ targetUser: principal, role });
      toast.success(`User role updated to ${getRoleLabel(role)}`);
    } catch (error) {
      toast.error('Failed to update user role');
      console.error(error);
    }
  };

  const handleDirectSetApproval = async (principal: any, approved: boolean) => {
    try {
      await setUserApproval.mutateAsync({ targetUser: principal, approved });
      toast.success(approved ? 'User approved' : 'User approval revoked');
    } catch (error) {
      toast.error('Failed to update approval status');
      console.error(error);
    }
  };

  const handleIncrementCounter = async (principal: any, counterType: Variant_missedBOD_zeroedDuringEvent_missedWonder) => {
    try {
      await incrementCounter.mutateAsync({ user: principal, counterType });
      toast.success('Counter incremented');
    } catch (error) {
      toast.error('Failed to increment counter');
      console.error(error);
    }
  };

  const handleDecrementCounter = async (principal: any, counterType: Variant_missedBOD_zeroedDuringEvent_missedWonder) => {
    try {
      await decrementCounter.mutateAsync({ user: principal, counterType });
      toast.success('Counter decremented');
    } catch (error) {
      toast.error('Failed to decrement counter');
      console.error(error);
    }
  };

  const getRoleLabel = (role: UserRole) => {
    switch (role) {
      case UserRole.superUser:
        return 'Super User';
      case UserRole.admin:
        return 'Admin';
      case UserRole.user:
        return 'User';
    }
  };

  const filteredAndSortedUsers = useMemo(() => {
    if (!users) return [];

    let filtered = users.filter(user => {
      const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           user.principal.toString().toLowerCase().includes(searchTerm.toLowerCase());
      const matchesRole = roleFilter === 'all' || user.role === roleFilter;
      const matchesAlliance = allianceFilter === 'all' || user.alliance === allianceFilter;
      const matchesApproval = approvalFilter === 'all' || 
                             (approvalFilter === 'approved' && user.isApproved) ||
                             (approvalFilter === 'pending' && !user.isApproved);
      
      return matchesSearch && matchesRole && matchesAlliance && matchesApproval;
    });

    filtered.sort((a, b) => {
      let comparison = 0;
      
      switch (sortField) {
        case 'name':
          comparison = a.name.localeCompare(b.name);
          break;
        case 'role':
          comparison = a.role.localeCompare(b.role);
          break;
        case 'alliance':
          comparison = a.alliance.localeCompare(b.alliance);
          break;
        case 'approval':
          comparison = (a.isApproved === b.isApproved) ? 0 : a.isApproved ? -1 : 1;
          break;
        case 'missedBOD':
          comparison = Number(a.missedBOD) - Number(b.missedBOD);
          break;
        case 'missedWonder':
          comparison = Number(a.missedWonder) - Number(b.missedWonder);
          break;
        case 'zeroedDuringEvent':
          comparison = Number(a.zeroedDuringEvent) - Number(b.zeroedDuringEvent);
          break;
      }

      return sortDirection === 'asc' ? comparison : -comparison;
    });

    return filtered;
  }, [users, searchTerm, roleFilter, allianceFilter, approvalFilter, sortField, sortDirection]);

  const getRoleBadge = (role: UserRole) => {
    switch (role) {
      case UserRole.superUser:
        return <Badge className="bg-purple-500/20 text-purple-700 dark:text-purple-400"><Crown className="h-3 w-3 mr-1" />Super User</Badge>;
      case UserRole.admin:
        return <Badge className="bg-blue-500/20 text-blue-700 dark:text-blue-400"><Shield className="h-3 w-3 mr-1" />Admin</Badge>;
      case UserRole.user:
        return <Badge variant="secondary"><User className="h-3 w-3 mr-1" />User</Badge>;
    }
  };

  const getAllianceBadge = (alliance: Alliance) => {
    return alliance === Alliance.KNY ? (
      <Badge variant="default">KNY</Badge>
    ) : (
      <Badge variant="outline">DXR</Badge>
    );
  };

  const getApprovalBadge = (isApproved: boolean) => {
    return isApproved ? (
      <Badge className="bg-green-500/20 text-green-700 dark:text-green-400">
        <CheckCircle className="h-3 w-3 mr-1" />
        Approved
      </Badge>
    ) : (
      <Badge variant="secondary">Pending</Badge>
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>All Users</CardTitle>
        <CardDescription>
          {isSuperUser 
            ? 'View and directly manage all users - modify roles, approval status, tracking counters, and handle role requests (Super User only)'
            : isAdminOrSuperUser
            ? 'View all registered users with their roles, approval status, and tracking counters. Admins can manage counters and approve role requests.'
            : 'View all registered users with their roles, approval status, and tracking counters'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Filters */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name or principal..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
              />
            </div>
            
            <Select value={roleFilter} onValueChange={setRoleFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Roles</SelectItem>
                <SelectItem value={UserRole.user}>User</SelectItem>
                <SelectItem value={UserRole.admin}>Admin</SelectItem>
                <SelectItem value={UserRole.superUser}>Super User</SelectItem>
              </SelectContent>
            </Select>

            <Select value={allianceFilter} onValueChange={setAllianceFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by alliance" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Alliances</SelectItem>
                <SelectItem value={Alliance.KNY}>KNY</SelectItem>
                <SelectItem value={Alliance.DXR}>DXR</SelectItem>
              </SelectContent>
            </Select>

            <Select value={approvalFilter} onValueChange={setApprovalFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by approval" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Users Table */}
          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">Loading...</div>
          ) : filteredAndSortedUsers.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No users found matching your filters
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleSort('name')}
                        className="h-8 px-2"
                      >
                        Name
                        <ArrowUpDown className="ml-2 h-3 w-3" />
                      </Button>
                    </TableHead>
                    <TableHead>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleSort('role')}
                        className="h-8 px-2"
                      >
                        Role
                        <ArrowUpDown className="ml-2 h-3 w-3" />
                      </Button>
                    </TableHead>
                    <TableHead>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleSort('alliance')}
                        className="h-8 px-2"
                      >
                        Alliance
                        <ArrowUpDown className="ml-2 h-3 w-3" />
                      </Button>
                    </TableHead>
                    <TableHead>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleSort('approval')}
                        className="h-8 px-2"
                      >
                        Approval
                        <ArrowUpDown className="ml-2 h-3 w-3" />
                      </Button>
                    </TableHead>
                    <TableHead>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleSort('missedBOD')}
                        className="h-8 px-2"
                      >
                        Missed BOD
                        <ArrowUpDown className="ml-2 h-3 w-3" />
                      </Button>
                    </TableHead>
                    <TableHead>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleSort('missedWonder')}
                        className="h-8 px-2"
                      >
                        Missed Wonder
                        <ArrowUpDown className="ml-2 h-3 w-3" />
                      </Button>
                    </TableHead>
                    <TableHead>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleSort('zeroedDuringEvent')}
                        className="h-8 px-2"
                      >
                        Got Zeroed
                        <ArrowUpDown className="ml-2 h-3 w-3" />
                      </Button>
                    </TableHead>
                    <TableHead>Role Request</TableHead>
                    {(isSuperUser || isAdminOrSuperUser) && (
                      <TableHead className="text-right">Actions</TableHead>
                    )}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredAndSortedUsers.map((user, idx) => {
                    const pendingRoleRequest = user.pendingRoleRequest;
                    
                    return (
                      <TableRow key={idx}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{user.name}</div>
                            <div className="font-mono text-xs text-muted-foreground">
                              {user.principal.toString().slice(0, 20)}...
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>{getRoleBadge(user.role)}</TableCell>
                        <TableCell>{getAllianceBadge(user.alliance)}</TableCell>
                        <TableCell>{getApprovalBadge(user.isApproved)}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            {isAdminOrSuperUser && (
                              <>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-6 w-6"
                                  onClick={() => handleDecrementCounter(user.principal, Variant_missedBOD_zeroedDuringEvent_missedWonder.missedBOD)}
                                  disabled={incrementCounter.isPending || decrementCounter.isPending || Number(user.missedBOD) === 0}
                                >
                                  <Minus className="h-3 w-3" />
                                </Button>
                              </>
                            )}
                            <span className="font-medium min-w-[2ch] text-center">{user.missedBOD.toString()}</span>
                            {isAdminOrSuperUser && (
                              <>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-6 w-6"
                                  onClick={() => handleIncrementCounter(user.principal, Variant_missedBOD_zeroedDuringEvent_missedWonder.missedBOD)}
                                  disabled={incrementCounter.isPending || decrementCounter.isPending}
                                >
                                  <Plus className="h-3 w-3" />
                                </Button>
                              </>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            {isAdminOrSuperUser && (
                              <>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-6 w-6"
                                  onClick={() => handleDecrementCounter(user.principal, Variant_missedBOD_zeroedDuringEvent_missedWonder.missedWonder)}
                                  disabled={incrementCounter.isPending || decrementCounter.isPending || Number(user.missedWonder) === 0}
                                >
                                  <Minus className="h-3 w-3" />
                                </Button>
                              </>
                            )}
                            <span className="font-medium min-w-[2ch] text-center">{user.missedWonder.toString()}</span>
                            {isAdminOrSuperUser && (
                              <>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-6 w-6"
                                  onClick={() => handleIncrementCounter(user.principal, Variant_missedBOD_zeroedDuringEvent_missedWonder.missedWonder)}
                                  disabled={incrementCounter.isPending || decrementCounter.isPending}
                                >
                                  <Plus className="h-3 w-3" />
                                </Button>
                              </>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            {isAdminOrSuperUser && (
                              <>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-6 w-6"
                                  onClick={() => handleDecrementCounter(user.principal, Variant_missedBOD_zeroedDuringEvent_missedWonder.zeroedDuringEvent)}
                                  disabled={incrementCounter.isPending || decrementCounter.isPending || Number(user.zeroedDuringEvent) === 0}
                                >
                                  <Minus className="h-3 w-3" />
                                </Button>
                              </>
                            )}
                            <span className="font-medium min-w-[2ch] text-center">{user.zeroedDuringEvent.toString()}</span>
                            {isAdminOrSuperUser && (
                              <>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-6 w-6"
                                  onClick={() => handleIncrementCounter(user.principal, Variant_missedBOD_zeroedDuringEvent_missedWonder.zeroedDuringEvent)}
                                  disabled={incrementCounter.isPending || decrementCounter.isPending}
                                >
                                  <Plus className="h-3 w-3" />
                                </Button>
                              </>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          {pendingRoleRequest ? (
                            <Badge variant="outline" className="bg-yellow-500/10 text-yellow-700 dark:text-yellow-400">
                              Requesting: {getRoleLabel(pendingRoleRequest)}
                            </Badge>
                          ) : (
                            <span className="text-muted-foreground text-sm">None</span>
                          )}
                        </TableCell>
                        {(isSuperUser || isAdminOrSuperUser) && (
                          <TableCell className="text-right">
                            {isSuperUser ? (
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="sm">
                                    <MoreVertical className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-56">
                                  <DropdownMenuLabel>User Management (Super User)</DropdownMenuLabel>
                                  <DropdownMenuSeparator />
                                  
                                  {/* Role Management - Super User Only */}
                                  <DropdownMenuLabel className="text-xs text-muted-foreground">Set Role</DropdownMenuLabel>
                                  <DropdownMenuItem 
                                    onClick={() => handleDirectSetRole(user.principal, UserRole.user)}
                                    disabled={user.role === UserRole.user || setUserRole.isPending}
                                  >
                                    <User className="h-4 w-4 mr-2" />
                                    Set as User
                                  </DropdownMenuItem>
                                  <DropdownMenuItem 
                                    onClick={() => handleDirectSetRole(user.principal, UserRole.admin)}
                                    disabled={user.role === UserRole.admin || setUserRole.isPending}
                                  >
                                    <Shield className="h-4 w-4 mr-2" />
                                    Set as Admin
                                  </DropdownMenuItem>
                                  <DropdownMenuItem 
                                    onClick={() => handleDirectSetRole(user.principal, UserRole.superUser)}
                                    disabled={user.role === UserRole.superUser || setUserRole.isPending}
                                  >
                                    <Crown className="h-4 w-4 mr-2" />
                                    Set as Super User
                                  </DropdownMenuItem>
                                  
                                  <DropdownMenuSeparator />
                                  
                                  {/* Approval Management - Super User Only */}
                                  <DropdownMenuLabel className="text-xs text-muted-foreground">Approval Status</DropdownMenuLabel>
                                  <DropdownMenuItem 
                                    onClick={() => handleDirectSetApproval(user.principal, true)}
                                    disabled={user.isApproved || setUserApproval.isPending}
                                  >
                                    <CheckCircle className="h-4 w-4 mr-2 text-green-600" />
                                    Approve User
                                  </DropdownMenuItem>
                                  <DropdownMenuItem 
                                    onClick={() => handleDirectSetApproval(user.principal, false)}
                                    disabled={!user.isApproved || setUserApproval.isPending}
                                  >
                                    <XCircle className="h-4 w-4 mr-2 text-red-600" />
                                    Revoke Approval
                                  </DropdownMenuItem>
                                  
                                  {/* Role Request Actions */}
                                  {pendingRoleRequest && (
                                    <>
                                      <DropdownMenuSeparator />
                                      <DropdownMenuLabel className="text-xs text-muted-foreground">Role Request</DropdownMenuLabel>
                                      <DropdownMenuItem 
                                        onClick={() => handleApproveRole(user.principal)}
                                        disabled={approveRole.isPending}
                                      >
                                        <CheckCircle className="h-4 w-4 mr-2 text-green-600" />
                                        Approve Request
                                      </DropdownMenuItem>
                                      <DropdownMenuItem 
                                        onClick={() => handleDenyRole(user.principal)}
                                        disabled={denyRole.isPending}
                                      >
                                        <XCircle className="h-4 w-4 mr-2 text-red-600" />
                                        Deny Request
                                      </DropdownMenuItem>
                                    </>
                                  )}
                                </DropdownMenuContent>
                              </DropdownMenu>
                            ) : (
                              pendingRoleRequest && isAdminOrSuperUser && (
                                <div className="flex gap-2 justify-end">
                                  <Button
                                    size="sm"
                                    variant="default"
                                    onClick={() => handleApproveRole(user.principal)}
                                    disabled={approveRole.isPending}
                                  >
                                    <CheckCircle className="h-3 w-3 mr-1" />
                                    Approve
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="destructive"
                                    onClick={() => handleDenyRole(user.principal)}
                                    disabled={denyRole.isPending}
                                  >
                                    <XCircle className="h-3 w-3 mr-1" />
                                    Deny
                                  </Button>
                                </div>
                              )
                            )}
                          </TableCell>
                        )}
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}

          <div className="text-sm text-muted-foreground">
            Showing {filteredAndSortedUsers.length} of {users?.length || 0} users
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

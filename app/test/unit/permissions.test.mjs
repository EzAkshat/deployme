import test from 'node:test';
import assert from 'node:assert/strict';

function canManageTeam(role) {
  return role === "OWNER" || role === "MANAGER";
}

function countOwners(members) {
  return members.filter((member) => member.role === "OWNER").length;
}

function isLastOwner(member, ownerCount) {
  return member.role === "OWNER" && ownerCount === 1;
}

function canChangeRole(currentRole, member, ownerCount) {
  return currentRole === "OWNER" && !isLastOwner(member, ownerCount);
}

function canRemoveMember({ currentRole, currentUserId, member, ownerCount }) {
  return (
    member.user.id !== currentUserId &&
    !isLastOwner(member, ownerCount) &&
    (currentRole === "OWNER" ||
      (currentRole === "MANAGER" && member.role === "MEMBER"))
  );
}

test('Team permissions: canManageTeam', () => {
  assert.equal(countOwners([{ role: 'OWNER' }, { role: 'MEMBER' }]), 1);
  assert.equal(canManageTeam('OWNER'), true);
  assert.equal(canManageTeam('MANAGER'), true);
  assert.equal(canManageTeam('MEMBER'), false);
});

test('Team permissions: isLastOwner prevents demoting only owner', () => {
  const owner = { role: 'OWNER', user: { id: 1 } };
  assert.equal(isLastOwner(owner, 1), true);
  assert.equal(isLastOwner(owner, 2), false);

  assert.equal(canChangeRole('OWNER', owner, 1), false);
  assert.equal(canChangeRole('OWNER', owner, 2), true);
  assert.equal(canChangeRole('MANAGER', owner, 2), false);
});

test('Team permissions: canRemoveMember respects hierarchy and self-removal', () => {
  const member = { role: 'MEMBER', user: { id: 2 } };
  const owner = { role: 'OWNER', user: { id: 1 } };

  // Cannot remove self
  assert.equal(canRemoveMember({ currentRole: 'OWNER', currentUserId: 1, member: owner, ownerCount: 2 }), false);

  // Owner can remove member
  assert.equal(canRemoveMember({ currentRole: 'OWNER', currentUserId: 1, member, ownerCount: 2 }), true);

  // Manager can remove member
  assert.equal(canRemoveMember({ currentRole: 'MANAGER', currentUserId: 3, member, ownerCount: 2 }), true);

  // Manager cannot remove another manager or owner
  const manager = { role: 'MANAGER', user: { id: 4 } };
  assert.equal(canRemoveMember({ currentRole: 'MANAGER', currentUserId: 3, member: manager, ownerCount: 2 }), false);
});

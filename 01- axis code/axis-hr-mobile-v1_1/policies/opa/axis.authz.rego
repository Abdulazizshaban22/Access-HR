
package axis.authz
default allow = false

# Example ABAC: manager approves leave in same department
allow { input.action == "leaves:approve"; some d; d := input.resource.dept; d == input.user.dept; input.user.role == "manager" }

# Example RBAC: payroll view
allow { input.action == "payroll:view"; roles := input.user.roles; roles[_] == "payroll_viewer" }

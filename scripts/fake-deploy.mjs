// Pretends to deploy a pacticipant, so the course can practise the
// can-i-deploy, deploy, record recipe without deploying anything for real.
//
// Usage: node scripts/fake-deploy.mjs <pacticipant> <version> <environment>

const [pacticipant, version, environment] = process.argv.slice(2)

if (!pacticipant || !version || !environment) {
  console.error('Usage: node scripts/fake-deploy.mjs <pacticipant> <version> <environment>')
  process.exit(1)
}

console.log(`Deployed ${pacticipant} ${version} to ${environment}`)

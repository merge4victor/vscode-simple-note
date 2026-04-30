# List of repos to KEEP
$keepRepos = @("word-cloud-generator", "terraform", "campwatch", "Amazon-Connect-Up-and-Running", "AI-Web-Scraper", "vscode-simple-note")

# Get all repos for the authenticated user
$reposJson = gh repo list merge4victor --limit 1000 --json name
$repos = ($reposJson | ConvertFrom-Json).name

# Delete repos that are NOT in the keep list
foreach ($repo in $repos) {
    if ($keepRepos -notcontains $repo) {
        Write-Host "Deleting: $repo"
        gh repo delete "merge4victor/$repo" --yes
    } else {
        Write-Host "Keeping: $repo"
    }
}

Write-Host "Done!"
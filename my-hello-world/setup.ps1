# Temporary execution policy bypass
Set-ExecutionPolicy Bypass -Scope Process -Force

# Required Node.js version
$required_version = "18.17.10"

# Check disk space
function Check-DiskSpace {
    $free_space = [math]::Round((Get-PSDrive C).Free / 1MB, 2)

    if ($free_space -le 600) {
        Write-Output "Disk space is less than 600MB. Please free up space and try again."
        Start-Sleep -Seconds 5
        exit 1
    }
    else {
        Write-Output "Available disk space: ${free_space}MB"
    }
}

# Check administrator privileges
function Check-AdminPrivileges {
    $current_identity = [System.Security.Principal.WindowsIdentity]::GetCurrent()
    $current_principal = New-Object System.Security.Principal.WindowsPrincipal($current_identity)

    if (-not $current_principal.IsInRole([System.Security.Principal.WindowsBuiltInRole]::Administrator)) {
        Write-Output "Administrator privileges are required. Closing in 5 seconds."
        Start-Sleep -Seconds 5
        exit 1
    }
    else {
        Write-Output "Running with administrator privileges."
    }
}

# Pre-check
Check-DiskSpace
Check-AdminPrivileges

# Check Chocolatey
if (-not (Get-Command choco -ErrorAction SilentlyContinue)) {

    Write-Output "Chocolatey is not installed. Installing..."

    [System.Net.ServicePointManager]::SecurityProtocol =
        [System.Net.ServicePointManager]::SecurityProtocol -bor 3072

    Invoke-Expression (
        (New-Object System.Net.WebClient).DownloadString(
            'https://community.chocolatey.org/install.ps1'
        )
    )

    $env:Path += ";$env:ALLUSERSPROFILE\chocolatey\bin"

    Write-Output "Chocolatey installation completed."
}
else {
    Write-Output "Chocolatey is already installed."
}

# Check Node.js
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {

    Write-Output "Node.js is not installed. Installing..."

    choco install nodejs -y

    $env:Path += ";C:\Program Files\nodejs"

    Write-Output "Node.js installation completed."
}
else {
    Write-Output "Node.js is already installed."
}

# Verify Node.js command
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Output "Node.js command is not available. Please restart your PC and try again."
    exit 1
}

# Check Node.js version
$current_version = [version]((node --version).TrimStart('v'))

Write-Output "Current Node.js version: $current_version"

# Compare versions
if ($current_version -lt [version]$required_version) {

    Write-Output "Updating Node.js..."

    choco upgrade nodejs -y

    Write-Output "Node.js update completed."
}
else {
    Write-Output "Node.js version meets the requirement. No update needed."
}

# Complete
Write-Output "Process completed successfully."
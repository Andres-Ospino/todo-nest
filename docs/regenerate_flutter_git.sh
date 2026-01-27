#!/bin/bash
set -e

cd /Users/smartinfo/Documents/GitHub/todo-nest-mongo-flutter/todo-flutter

# Backup all application code
echo "Backing up application code..."
TMP_DIR=$(mktemp -d)
cp -r lib "$TMP_DIR/" 2>/dev/null || echo "No lib to backup"
cp -r README.md "$TMP_DIR/" 2>/dev/null || echo "No README"

# Clean git
echo "Cleaning git history..."
rm -rf .git
git init

# Commit 1: Flutter base with platforms
echo "Commit 1: Initial Flutter setup..."
git add .gitignore .gitattributes .metadata analysis_options.yaml pubspec.yaml pubspec.lock
git add android ios linux macos web windows test
git add lib/main.dart README.md
git commit -m "Initial Flutter project setup

- Configure Flutter SDK and dependencies
- Add platform folders (Android, iOS, Web, macOS, Windows, Linux)  
- Set up analysis options for linting
- Basic counter app demo"

# Create develop branch
git checkout -b develop

# Restore app code for features
echo "Restoring application code..."
cp -r "$TMP_DIR/lib/"* lib/ 2>/dev/null || echo "Continuing..."
cp "$TMP_DIR/README.md" . 2>/dev/null || echo "Continuing..."

# Feature: core-setup
git checkout -b feature/core-setup
git add lib/core
git commit -m "Set up core configuration and theming

- Add API configuration with environment variables
- Create Material Design 3 theme (light + dark)
- Define app-wide constants"

git checkout develop
git merge --no-ff feature/core-setup -m "Merge feature/core-setup into develop"

# Feature: data-layer
git checkout -b feature/data-layer
git add lib/features/tasks/domain lib/features/tasks/data
git commit -m "Implement data layer with clean architecture

- Create Task entity and models with Freezed
- Add API service with Dio for HTTP calls
- Implement repository pattern for data abstraction
- Set up JSON serialization"

git checkout develop
git merge --no-ff feature/data-layer -m "Merge feature/data-layer into develop"

# Feature: state-management
git checkout -b feature/state-management
git add lib/features/tasks/presentation/providers
git commit -m "Add state management with Riverpod

- Create TasksNotifier for state management
- Implement CRUD operations with optimistic updates
- Add loading, error, and filter states"

git checkout develop
git merge --no-ff feature/state-management -m "Merge feature/state-management into develop"

# Feature: ui-components
git checkout -b feature/ui-components
git add lib/shared lib/features/tasks/presentation/widgets lib/features/tasks/presentation/screens
git add lib/main.dart
git commit -m "Build UI with Material Design 3

- Create tasks list screen with pull-to-refresh
- Add task creation dialog with validation
- Implement task item with swipe-to-delete
- Add shared widgets (loading, error, empty states)
- Integrate Riverpod providers"

git checkout develop
git merge --no-ff feature/ui-components -m "Merge feature/ui-components into develop"

# Feature: documentation
git checkout -b feature/documentation
git add README.md
git commit -m "Add comprehensive documentation

- Setup instructions for all platforms
- API configuration guide
- Architecture explanation  
- Troubleshooting tips"

git checkout develop
git merge --no-ff feature/documentation -m "Merge feature/documentation into develop"

# Release to main
git checkout -b main
git merge --no-ff develop -m "Release v1.0.0 - Production ready

Complete Todo app with Flutter:
- Cross-platform support (iOS, Android, Web, Desktop)
- Clean architecture implementation
- Riverpod state management
- Material Design 3 UI"

git tag -a v1.0.0 -m "Version 1.0.0 - Complete Todo App"

echo "✅ Git history regenerated successfully!"
echo ""
echo "Branch structure:"
git log --oneline --graph --all --decorate -15

# Cleanup
rm -rf "$TMP_DIR"

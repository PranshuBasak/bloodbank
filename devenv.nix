{ pkgs, ... }:

{
  cachix.enable = false;

  packages = [
    pkgs.blood
    pkgs.clang
    pkgs.lld
    pkgs.git
    pkgs.curl
    pkgs.python3
    pkgs.nodejs
  ];

  env = {
    BLOOD_CC = "${pkgs.clang}/bin/clang";
  };

  scripts = {
    registry.exec = "python3 tools/build_registry.py --check";
    web-check.exec = "node --check site/theme.js && node --check site/blood-sheet-fx.js && node --check site/app.js";
    boundaries.exec = "bash tools/check_blood_boundaries.sh";
    e2e.exec = "bash tests/run_cli_e2e.sh";
    lint.exec = "blood lint";
    test.exec = "blood test";
    check.exec = "registry && web-check && boundaries && blood check && lint && test";
  };

  git-hooks.excludes = [ ".devenv" "site/api" ];
  git-hooks.hooks = {
    check-added-large-files.enable = true;
    detect-private-keys.enable = true;
    end-of-file-fixer.enable = true;
    trim-trailing-whitespace.enable = true;
  };

  enterShell = ''
    blood --version
    clang --version | head -n 1
  '';
}

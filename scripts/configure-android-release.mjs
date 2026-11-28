import fs from 'node:fs';

import path from 'node:path';

const mode = process.argv[2] || 'sdk';
const flavor = (process.argv[3] || 'customer').toLowerCase();

function findMainActivity(dir) {
  if (!fs.existsSync(dir)) return null;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      const found = findMainActivity(fullPath);
      if (found) return found;
    } else if (entry.name === 'MainActivity.java') {
      return fullPath;
    }
  }
  return null;
}

function patchMainActivityInsets(appFlavor) {
  const javaRoot = 'android/app/src/main/java';
  const mainActivityPath = findMainActivity(javaRoot);
  if (!mainActivityPath) {
    throw new Error(`Could not locate MainActivity.java under ${javaRoot}`);
  }

  const original = fs.readFileSync(mainActivityPath, 'utf8');
  const pkgMatch = original.match(/^\s*package\s+([^;]+);/m);
  if (!pkgMatch) {
    throw new Error(`Could not find package declaration in ${mainActivityPath}`);
  }

  const packageName = pkgMatch[1].trim();
  const isAdmin = appFlavor === 'admin';
  // Match each app's exact top/bottom bar palette with proper icon contrast
  const barHex = isAdmin ? '#121215' : '#FFF9FB';
  const lightSystemBars = !isAdmin;

  const updatedJava = `package ${packageName};

import android.graphics.Color;
import android.os.Bundle;
import android.view.View;
import android.view.Window;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    @SuppressWarnings("deprecation")
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        final int barBgColor = Color.parseColor("${barHex}");
        final boolean lightSystemBars = ${lightSystemBars ? 'true' : 'false'};

        Window window = getWindow();
        window.getDecorView().setBackgroundColor(barBgColor);
        window.setStatusBarColor(barBgColor);
        window.setNavigationBarColor(barBgColor);

        WindowInsetsControllerCompat insetsController =
            WindowCompat.getInsetsController(window, window.getDecorView());
        if (insetsController != null) {
            insetsController.setAppearanceLightStatusBars(lightSystemBars);
            insetsController.setAppearanceLightNavigationBars(lightSystemBars);
        }

        View contentView = findViewById(android.R.id.content);
        if (contentView != null) {
            contentView.setBackgroundColor(barBgColor);
            ViewCompat.setOnApplyWindowInsetsListener(contentView, (view, windowInsets) -> {
                Insets bars = windowInsets.getInsets(
                    WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout()
                );
                Insets ime = windowInsets.getInsets(WindowInsetsCompat.Type.ime());
                view.setPadding(bars.left, bars.top, bars.right, Math.max(bars.bottom, ime.bottom));
                return WindowInsetsCompat.CONSUMED;
            });
            ViewCompat.requestApplyInsets(contentView);
        }
    }
}
`;

  fs.writeFileSync(mainActivityPath, updatedJava);
  console.log(
    `Patched ${mainActivityPath} for Android 15 safe-area insets (flavor=${appFlavor}, bg=${barHex}, lightIcons=${!lightSystemBars})`
  );
}

if (mode === 'sdk') {
  const varsPath = 'android/variables.gradle';
  let vars = fs.readFileSync(varsPath, 'utf8');
  vars = vars.replace(/compileSdkVersion\s*=\s*\d+/, 'compileSdkVersion = 35');
  vars = vars.replace(/targetSdkVersion\s*=\s*\d+/, 'targetSdkVersion = 35');
  fs.writeFileSync(varsPath, vars);

  const buildPath = 'android/app/build.gradle';
  let gradle = fs.readFileSync(buildPath, 'utf8');
  const runNum = Number(process.env.GITHUB_RUN_NUMBER || '1');
  const versionCode = 100 + runNum;
  const versionName = `1.0.${runNum}`;
  gradle = gradle.replace(/versionCode\s+\d+/, `versionCode ${versionCode}`);
  gradle = gradle.replace(/versionName\s+"[^"]+"/, `versionName "${versionName}"`);
  fs.writeFileSync(buildPath, gradle);

  const propsPath = 'android/gradle.properties';
  let props = fs.existsSync(propsPath) ? fs.readFileSync(propsPath, 'utf8') : '';
  if (!props.includes('android.suppressUnsupportedCompileSdk')) {
    props += '\nandroid.suppressUnsupportedCompileSdk=35\n';
    fs.writeFileSync(propsPath, props);
  }

  patchMainActivityInsets(flavor);

  console.log(`Configured SDK 35, versionCode=${versionCode}, versionName=${versionName}`);
} else if (mode === 'signing') {
  const buildPath = 'android/app/build.gradle';
  const gradle = fs.readFileSync(buildPath, 'utf8');

  const signingBlock = [
    '    signingConfigs {',
    '        release {',
    '            storeFile file("upload-keystore.jks")',
    '            storePassword System.getenv("ANDROID_KEYSTORE_PASSWORD")',
    '            keyAlias System.getenv("ANDROID_KEY_ALIAS")',
    '            keyPassword System.getenv("ANDROID_KEY_PASSWORD")',
    '        }',
    '    }',
  ].join('\n');

  const replaced = gradle.replace(
    /buildTypes\s*\{\s*release\s*\{/,
    `${signingBlock}\n    buildTypes {\n        release {\n            signingConfig signingConfigs.release`
  );

  if (replaced === gradle) {
    throw new Error('Could not locate buildTypes { release { } block in android/app/build.gradle');
  }

  fs.writeFileSync(buildPath, replaced);
  console.log('Injected release signingConfig into android/app/build.gradle');
} else {
  throw new Error(`Unknown mode: ${mode}`);
}

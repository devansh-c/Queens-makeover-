import fs from 'node:fs';

const mode = process.argv[2] || 'sdk';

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

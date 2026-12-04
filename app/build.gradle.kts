import java.io.StringReader
import java.util.Properties

plugins {
    alias(libs.plugins.android.application)
}

//URL del backend leída de local.properties (no versionado); vacía si no está definida
val apiBaseUrl: String = providers
    .fileContents(rootProject.layout.projectDirectory.file("local.properties"))
    .asText
    .map { texto -> Properties().apply { load(StringReader(texto)) }.getProperty("API_BASE_URL", "").trim() }
    .getOrElse("")

android {
    namespace = "co.edu.uniminuto.Movil_EcoBogota"
    compileSdk {
        version = release(37)
    }

    defaultConfig {
        applicationId = "co.edu.uniminuto.Movil_EcoBogota"
        minSdk = 26
        targetSdk = 37
        versionCode = 1
        versionName = "1.0"

        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"

        buildConfigField("String", "API_BASE_URL", "\"$apiBaseUrl\"")
    }

    buildFeatures {
        buildConfig = true
    }

    buildTypes {
        release {
            optimization {
                enable = true
                packageScope = setOf("androidx.**", "kotlin.**", "kotlinx.**")
            }
        }
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_11
        targetCompatibility = JavaVersion.VERSION_11
    }
}

dependencies {
    implementation(libs.activity.ktx)
    implementation(libs.appcompat)
    implementation(libs.constraintlayout)
    implementation(libs.material)
    implementation(libs.retrofit)
    implementation(libs.converter.gson)
    implementation(libs.logging.interceptor)
    implementation(libs.recyclerview)
    implementation(libs.cardview)
    implementation(libs.security.crypto)
    implementation(libs.play.services.location)
    implementation(libs.camera.core)
    implementation(libs.camera.camera2)
    implementation(libs.camera.lifecycle)
    implementation(libs.camera.view)
    testImplementation(libs.junit)
    androidTestImplementation(libs.espresso.core)
    androidTestImplementation(libs.ext.junit)
    constraints {
        implementation(libs.androidx.viewpager2) {
            because("Evitar la versión beta que introduce recyclerview 1.4.0")
        }
    }
}
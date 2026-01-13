/**
 * Output Mixer implementation
 */

#include "mixer.h"
#include <Arduino.h>

static MixerType currentMixer = MIXER_DISABLED;

void mixer_init(MixerType type) {
    currentMixer = type;
}

void mixer_set_type(MixerType type) {
    currentMixer = type;
}

MixerType mixer_get_type() {
    return currentMixer;
}

void mixer_apply(float roll, float pitch, float yaw, float throttle, float *outputs) {
    // Normalize inputs to -1 to 1 range (assuming PID output is -500 to 500)
    roll /= 500.0f;
    pitch /= 500.0f;
    yaw /= 500.0f;

    // Initialize outputs to neutral
    for (int i = 0; i < MAX_PWM_CHANNELS; i++) {
        outputs[i] = 0.5f; // Neutral position
    }

    switch (currentMixer) {
        case MIXER_FIXED_WING:
            // Channel 1: Aileron (roll)
            outputs[0] = 0.5f + roll * 0.5f;
            // Channel 2: Elevator (pitch)
            outputs[1] = 0.5f + pitch * 0.5f;
            // Channel 3: Rudder (yaw)
            outputs[2] = 0.5f + yaw * 0.5f;
            // Channel 4: Throttle (direct)
            outputs[3] = throttle;
            break;

        case MIXER_QUAD_X:
            // Quadcopter X configuration
            //      Front
            //   M1(CW)  M2(CCW)
            //       \  /
            //        \/
            //        /\
            //       /  \
            //  M4(CCW)  M3(CW)
            //      Back

            // M1 = Front-Left (CW)
            outputs[0] = constrain(throttle - roll + pitch - yaw, 0.0f, 1.0f);
            // M2 = Front-Right (CCW)
            outputs[1] = constrain(throttle + roll + pitch + yaw, 0.0f, 1.0f);
            // M3 = Back-Right (CW)
            outputs[2] = constrain(throttle + roll - pitch - yaw, 0.0f, 1.0f);
            // M4 = Back-Left (CCW)
            outputs[3] = constrain(throttle - roll - pitch + yaw, 0.0f, 1.0f);
            break;

        case MIXER_QUAD_PLUS:
            // Quadcopter + configuration
            //        M1(Front, CW)
            //           |
            //  M4(Left) + M2(Right)
            //    CCW    |    CCW
            //        M3(Back, CW)

            // M1 = Front (CW)
            outputs[0] = constrain(throttle + pitch - yaw, 0.0f, 1.0f);
            // M2 = Right (CCW)
            outputs[1] = constrain(throttle + roll + yaw, 0.0f, 1.0f);
            // M3 = Back (CW)
            outputs[2] = constrain(throttle - pitch - yaw, 0.0f, 1.0f);
            // M4 = Left (CCW)
            outputs[3] = constrain(throttle - roll + yaw, 0.0f, 1.0f);
            break;

        case MIXER_ROVER_DIFF:
            // Differential drive (tank steering)
            // Channel 1: Left motor
            outputs[0] = constrain(0.5f + (throttle - 0.5f) - yaw * 0.5f, 0.0f, 1.0f);
            // Channel 2: Right motor
            outputs[1] = constrain(0.5f + (throttle - 0.5f) + yaw * 0.5f, 0.0f, 1.0f);
            break;

        case MIXER_ROVER_CAR:
            // Car/Ackermann steering
            // Channel 1: Steering servo (yaw)
            outputs[0] = 0.5f + yaw * 0.5f;
            // Channel 2: Throttle ESC
            outputs[1] = throttle;
            break;

        case MIXER_BOAT:
            // Boat with rudder
            // Channel 1: Rudder servo (yaw)
            outputs[0] = 0.5f + yaw * 0.5f;
            // Channel 2: Motor ESC (throttle)
            outputs[1] = throttle;
            break;

        case MIXER_DISABLED:
        default:
            // All outputs at neutral/off
            for (int i = 0; i < MAX_PWM_CHANNELS; i++) {
                outputs[i] = 0.0f;
            }
            break;
    }
}
